import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "studio",
		compatibilityDate: "2026-09-21",
		assets: {
			notFoundHandling: "single-page-application",
		},
	},
});
