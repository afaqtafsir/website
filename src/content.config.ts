import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const mufassirSummit2026 = defineCollection({
	loader: glob({
		pattern: "**/*.md",
		base: "./src/content/edisi/mufassir-summit-2026",
		retainBody: false,
	}),
	schema: z.object({
		title: z.string(),
		subtitle: z.string().optional(),
		excerpt: z.string(),
		partNumber: z.number().int().min(0).max(5),
		partLabel: z.string(),
		author: z.string(),
		affiliation: z.string(),
		publishedAt: z.coerce.date(),
		readingMinutes: z.number().int().positive(),
		thumbnail: z.string().optional(),
		thumbnailAlt: z.string().optional(),
		isDemo: z.boolean().default(false),
	}),
});

export const collections = {
	mufassirSummit2026,
};
