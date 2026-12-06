import type { APIRoute } from "astro";
import { sanityClient } from "../sanity/client";
import { ALL_ARTICLES_QUERY, SITE_SETTINGS_QUERY } from "../sanity/queries";
import { resolveBlogSiteIdentity } from "../utils/site-identity";

export const GET: APIRoute = async ({ site, url }) => {
	const siteUrl = site
		? site.toString().replace(/\/$/, "")
		: url?.origin || "https://www.afaqtafsir.id";

	const [settings, articles] = await Promise.all([
		sanityClient.fetch(SITE_SETTINGS_QUERY),
		sanityClient.fetch(ALL_ARTICLES_QUERY),
	]);
	const { siteTitle, siteTagline } = resolveBlogSiteIdentity(settings);

	const items = articles
		.slice(0, 20)
		.map((article) => {
			const pubDate = article.publishedAt
				? new Date(article.publishedAt).toUTCString()
				: new Date().toUTCString();

			const articleUrl = `${siteUrl}/${article.slug}`;
			const title = escapeXml(article.title || "Untitled");
			const description = escapeXml(article.excerpt || "");

			return `    <item>
      <title>${title}</title>
      <link>${articleUrl}</link>
      <guid isPermaLink="true">${articleUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
    </item>`;
		})
		.filter(Boolean)
		.join("\n");

	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <description>${escapeXml(siteTagline)}</description>
    <link>${siteUrl}</link>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    <language>id</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

	return new Response(rss, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};

const XML_ESCAPE_PATTERNS = [
	[/&/g, "&amp;"],
	[/</g, "&lt;"],
	[/>/g, "&gt;"],
	[/"/g, "&quot;"],
	[/'/g, "&apos;"],
] as const;

function escapeXml(str: string): string {
	let result = str;
	for (const [pattern, replacement] of XML_ESCAPE_PATTERNS) {
		result = result.replace(pattern, replacement);
	}
	return result;
}
