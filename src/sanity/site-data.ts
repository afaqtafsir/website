import { getEntry } from "astro:content";
import { sanityClient } from "./client";
import {
	ALL_ARTICLES_QUERY,
	ARTICLE_BY_SLUG_QUERY,
	SITE_SETTINGS_QUERY,
} from "./queries";
import type {
	ALL_ARTICLE_DETAILS_QUERY_RESULT,
	ALL_ARTICLES_QUERY_RESULT,
	SITE_SETTINGS_QUERY_RESULT,
} from "./types";

async function getBuildData(): Promise<{
	articles: ALL_ARTICLES_QUERY_RESULT;
	articleDetails: ALL_ARTICLE_DETAILS_QUERY_RESULT;
	settings: SITE_SETTINGS_QUERY_RESULT;
}> {
	const entry = await getEntry("sanityBuildData", "site");
	if (!entry) throw new Error("Sanity data was not loaded for this build");
	return entry.data;
}

export async function getArticleList() {
	if (import.meta.env.SANITY_BUILD_DATA) return (await getBuildData()).articles;
	return sanityClient.fetch(ALL_ARTICLES_QUERY);
}

export async function getArticleBySlug(slug: string) {
	if (import.meta.env.SANITY_BUILD_DATA) {
		const { articleDetails } = await getBuildData();
		return articleDetails.find((article) => article.slug === slug) ?? null;
	}
	return sanityClient.fetch(ARTICLE_BY_SLUG_QUERY, { slug });
}

export async function getSiteSettings() {
	if (import.meta.env.SANITY_BUILD_DATA) return (await getBuildData()).settings;
	return sanityClient.fetch(SITE_SETTINGS_QUERY);
}
