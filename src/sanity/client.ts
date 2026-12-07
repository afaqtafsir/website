import { createClient } from "@sanity/client";

export const SANITY_PROJECT_ID =
	import.meta.env.PUBLIC_SANITY_PROJECT_ID || "z7qbny72";
export const SANITY_DATASET =
	import.meta.env.PUBLIC_SANITY_DATASET || "production";
export const SANITY_API_VERSION = "2026-02-01";

export const sanityClient = createClient({
	projectId: SANITY_PROJECT_ID,
	dataset: SANITY_DATASET,
	apiVersion: SANITY_API_VERSION,
	useCdn: false,
	perspective: "published",
});
