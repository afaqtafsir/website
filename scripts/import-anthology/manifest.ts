import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export interface AnthologyConfig {
	title: string;
	editionSlug: string;
	sourcePdf: string;
	pageOffset: number;
}

export interface ChapterEntry {
	id: string;
	part: number;
	title: string;
	slug: string;
	authorSlug: string | null;
	bookPages: [number, number];
	pdfPages: [number, number];
}

export interface AnthologyManifest {
	anthology: AnthologyConfig;
	chapters: ChapterEntry[];
}

export const DEFAULT_MANIFEST_PATH = resolve(
	process.cwd(),
	"references/chapters/manifest.json",
);

export const DEFAULT_PDF_DIR = resolve(
	process.cwd(),
	"references/chapters/pdf",
);

export const DEFAULT_MD_DIR = resolve(process.cwd(), "references/chapters/md");

export async function loadManifest(
	manifestPath = DEFAULT_MANIFEST_PATH,
): Promise<AnthologyManifest> {
	const raw = await readFile(manifestPath, "utf8");
	return JSON.parse(raw) as AnthologyManifest;
}

export function parseChapterFilter(
	raw: string | undefined,
): Set<string> | null {
	if (!raw) return null;
	const ids = raw
		.split(",")
		.map((part) => part.trim())
		.filter(Boolean)
		.map((id) => (/^\d+$/.test(id) ? id.padStart(2, "0") : id));
	return ids.length > 0 ? new Set(ids) : null;
}

export function selectChapters(
	manifest: AnthologyManifest,
	filter: Set<string> | null,
): ChapterEntry[] {
	if (!filter) return manifest.chapters;
	const matched = manifest.chapters.filter((ch) => filter.has(ch.id));
	const foundIds = new Set(matched.map((ch) => ch.id));
	const missing = [...filter].filter((id) => !foundIds.has(id));
	if (missing.length > 0) {
		throw new Error(`Unknown chapter ID(s): ${missing.join(", ")}`);
	}
	return matched;
}

export function chapterFilenameBase(chapter: ChapterEntry): string {
	return `${chapter.id}-${chapter.slug}`;
}
