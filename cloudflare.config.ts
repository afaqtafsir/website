import { bindings, defineConfig } from "cf/config";

export default defineConfig(({ isPreview }) => ({
	worker: {
		name: "website",
		compatibilityDate: "2026-09-21",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		observability: {
			enabled: true,
		},
		env: {
			// All Worker Previews share one database so they never touch production view counts.
			DB: isPreview
				? bindings.d1({
						name: "afaqtafsir-website-preview",
						id: "f8f78098-710a-4013-899b-af91c913f527",
					})
				: bindings.d1({
						name: "afaqtafsir-website",
						id: "d78c46b7-3657-4108-babb-80ad6d9c04d9",
					}),
		},
	},
}));
