import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { google } from "emdash/auth/providers/google";

const snapshotDirectory = process.env.AFAQ_PROD_SNAPSHOT_DIR;
const snapshotAdapterOptions = snapshotDirectory && {
	persistState: { path: join(snapshotDirectory, "state") },
	remoteBindings: false,
	inspectorPort: false,
};

export default defineConfig({
	site: "https://www.afaqtafsir.id",
	output: "server",
	adapter: cloudflare(snapshotAdapterOptions || undefined),
	cache: {
		provider: cacheCloudflare(),
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			authProviders: [google()],
			database: d1({ binding: "DB", session: "auto" }),
			storage: r2({ binding: "MEDIA" }),
		}),
		Boolean(snapshotDirectory) && {
			name: "production-snapshot",
			hooks: {
				"astro:server:start": async ({ address }) => {
					if (address.address !== "127.0.0.1") {
						throw new Error(
							"The production snapshot server must use the loopback address.",
						);
					}
					await writeFile(
						join(snapshotDirectory, "port"),
						String(address.port),
					);
				},
			},
		},
	],
	vite: {
		cacheDir: snapshotDirectory
			? "node_modules/.vite-prod-snapshot"
			: undefined,
		server: {
			fs: {
				// Preserve Vite's default blocklist and keep private snapshots out of HTTP responses.
				deny: [
					".env",
					".env.*",
					"*.{crt,pem,key,p12,pfx,cer,der}",
					".npmrc",
					".yarnrc.yml",
					"**/.git/**",
					"**/.wrangler/prod-snapshots/**",
				],
			},
		},
		optimizeDeps: {
			exclude: ["astro/app/manifest"],
		},
	},
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Plus Jakarta Sans",
			cssVariable: "--font-body",
			weights: [400, 500, 600, 700],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Lora",
			cssVariable: "--font-heading",
			weights: [400, 500, 600, 700],
			fallbacks: ["serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Amiri",
			cssVariable: "--font-arabic",
			weights: [400, 700],
			fallbacks: ["serif"],
		},
		{
			provider: fontProviders.google(),
			name: "JetBrains Mono",
			cssVariable: "--font-mono",
			weights: [400, 500],
			fallbacks: ["monospace"],
		},
	],
	devToolbar: { enabled: false },
});
