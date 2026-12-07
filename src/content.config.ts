import { defineCollection } from "astro:content";
import { sanityClient } from "./sanity/client";
import {
	ALL_ARTICLE_DETAILS_QUERY,
	SITE_SETTINGS_QUERY,
} from "./sanity/queries";

const sanityBuildData = defineCollection({
	loader: async () => {
		if (!import.meta.env.SANITY_BUILD_DATA) return [];

		const [articleDetails, settings] = await Promise.all([
			sanityClient.fetch(ALL_ARTICLE_DETAILS_QUERY),
			sanityClient.fetch(SITE_SETTINGS_QUERY),
		]);
		const articles = articleDetails.map(
			({ body, _updatedAt, ...summary }) => summary,
		);

		return [{ id: "site", articles, articleDetails, settings }];
	},
});

export const collections = { sanityBuildData };
