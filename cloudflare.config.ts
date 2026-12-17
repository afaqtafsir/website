import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "website",
		compatibilityDate: "2026-09-21",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		observability: {
			enabled: true,
		},
		env: {
			DB: bindings.d1({
				name: "afaqtafsir-website",
				id: "d78c46b7-3657-4108-babb-80ad6d9c04d9",
			}),
		},
	},
});
