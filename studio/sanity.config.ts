import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/schemaTypes";
import { structure } from "./src/structure";

const sharedConfig = {
	projectId: "z7qbny72",
	plugins: [structureTool({ structure }), visionTool()],
	schema: {
		types: schemaTypes,
	},
};

export default defineConfig([
	{
		...sharedConfig,
		name: "production",
		title: "Afaq Tafsir (Production)",
		basePath: "/production",
		dataset: "production",
	},
	{
		...sharedConfig,
		name: "staging",
		title: "Afaq Tafsir (Staging)",
		basePath: "/staging",
		dataset: "staging",
	},
]);
