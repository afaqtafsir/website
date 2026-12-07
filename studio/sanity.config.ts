import { visionTool } from "@sanity/vision";
import { defineConfig, type PortableTextPluginsProps } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/schemaTypes";
import { structure } from "./src/structure";
import { deployTool } from "./src/tools/DeployTool";

const sharedConfig = {
	projectId: "z7qbny72",
	plugins: [structureTool({ structure }), visionTool()],
	schema: {
		types: schemaTypes,
	},
	form: {
		components: {
			portableText: {
				plugins: (props: PortableTextPluginsProps) =>
					props.renderDefault({
						...props,
						plugins: {
							...props.plugins,
							table: {
								enabled: true,
							},
						},
					}),
			},
		},
	},
};

export default defineConfig([
	{
		...sharedConfig,
		name: "production",
		title: "Afaq Tafsir (Production)",
		basePath: "/production",
		dataset: "production",
		tools: (prev) => [...prev, deployTool],
	},
	{
		...sharedConfig,
		name: "staging",
		title: "Afaq Tafsir (Staging)",
		basePath: "/staging",
		dataset: "staging",
	},
]);
