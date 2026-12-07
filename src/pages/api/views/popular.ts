import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async () => {
	try {
		if (env?.DB) {
			const { results } = await env.DB.prepare(
				"SELECT slug, views FROM article_views WHERE views > 0 ORDER BY views DESC LIMIT 10",
			).all<{ slug: string; views: number }>();

			return new Response(JSON.stringify({ items: results ?? [] }), {
				status: 200,
				headers: {
					"Content-Type": "application/json",
					"Cache-Control": "public, max-age=120",
				},
			});
		}

		return new Response(JSON.stringify({ items: [] }), {
			status: 200,
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "public, max-age=120",
			},
		});
	} catch (err) {
		console.error("[analytics] Failed to fetch popular article views:", err);
		return new Response(JSON.stringify({ items: [] }), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		});
	}
};
