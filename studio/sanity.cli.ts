import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
	api: {
		projectId: "z7qbny72",
		dataset: "production",
	},
	typegen: {
		path: "../src/sanity/**/*.{ts,tsx}",
		schema: "schema.json",
		generates: "../src/sanity/types.ts",
		overloadClientMethods: true,
	},
	vite: {
		resolve: {
			tsconfigPaths: false,
		},
	},
});
