import { defineCollection } from "astro:content";
import { sanityClient } from "./sanity/client";
import { ALL_ARTICLES_QUERY, SITE_SETTINGS_QUERY } from "./sanity/queries";

const sanityBuildData = defineCollection({
	loader: async () => {
		if (!import.meta.env.SANITY_BUILD_DATA) return [];

		const [articles, settings] = await Promise.all([
			sanityClient.fetch(ALL_ARTICLES_QUERY),
			sanityClient.fetch(SITE_SETTINGS_QUERY),
		]);

		return [{ id: "site", articles, settings }];
	},
});

export const collections = { sanityBuildData };
