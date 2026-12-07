import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { z } from "zod";

const QURAN_COM_UTHMANI_ENDPOINT =
	"https://api.quran.com/api/v4/quran/verses/uthmani";

const VERSE_KEY_RE = /^\d+:\d+$/;
const ARABIC_INDIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

const QuranComVerseSchema = z.object({
	id: z.number().int().positive(),
	verse_key: z.string().regex(VERSE_KEY_RE),
	text_uthmani: z.string().min(1),
});

const QuranComUthmaniResponseSchema = z.object({
	verses: z.array(QuranComVerseSchema).min(1),
	meta: z.object({
		filters: z.record(z.string(), z.string()),
	}),
});

const QuranCacheSchema = z.record(
	z.string().regex(VERSE_KEY_RE),
	QuranComVerseSchema,
);

export type QuranComVerse = z.infer<typeof QuranComVerseSchema>;
export type QuranCache = z.infer<typeof QuranCacheSchema>;

export type ParsedQuranReference =
	| { ok: true; surah: number; ayahs: number[] }
	| { ok: false; error: string };

export interface FetchQuranOptions {
	cachePath?: string | null;
	refresh?: boolean;
}

export const DEFAULT_QURAN_CACHE_PATH = resolve(
	process.cwd(),
	"references/chapters/.quran-cache.json",
);

export function toArabicIndicNumber(n: number): string {
	return String(n)
		.split("")
		.map((ch) => ARABIC_INDIC_DIGITS[Number(ch)] ?? ch)
		.join("");
}

/**
 * Parses Indonesian/standard Quranic references such as:
 * - "QS. Ar-Rum [30]: 41"
 * - "QS. Al-Baqarah [2]: 11–12"
 * - "QS. Ar-Rahman (55): 7-9"
 * - "2:11-12" or "2:11, 12"
 */
export function parseQuranReference(reference: string): ParsedQuranReference {
	const trimmed = reference.trim();
	if (!trimmed) {
		return { ok: false, error: "Quran reference is empty." };
	}

	// Match "[30]: 41", "(30): 41", or bare "30:41"
	const match = trimmed.match(
		/(?:[[(](\d{1,3})[\])]|(\d{1,3}))\s*:\s*([\d,\s\-–—]+)/,
	);
	if (!match) {
		return {
			ok: false,
			error: `Could not extract surah:ayah numbers from reference "${trimmed}". Expected format like "QS. Ar-Rum [30]: 41".`,
		};
	}

	const surah = Number(match[1] ?? match[2]);
	if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
		return {
			ok: false,
			error: `Invalid surah number ${surah} in reference "${trimmed}" (must be 1–114).`,
		};
	}

	const ayahExpr = match[3].trim();
	const ayahs: number[] = [];
	for (const segment of ayahExpr.split(",")) {
		const part = segment.trim();
		if (!part) continue;
		const rangeMatch = part.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
		if (rangeMatch) {
			const start = Number(rangeMatch[1]);
			const end = Number(rangeMatch[2]);
			if (start < 1 || end < start) {
				return {
					ok: false,
					error: `Invalid ayah range "${part}" in reference "${trimmed}".`,
				};
			}
			for (let a = start; a <= end; a++) {
				ayahs.push(a);
			}
		} else if (/^\d+$/.test(part)) {
			const ayah = Number(part);
			if (ayah < 1) {
				return {
					ok: false,
					error: `Invalid ayah number "${part}" in reference "${trimmed}".`,
				};
			}
			ayahs.push(ayah);
		} else {
			return {
				ok: false,
				error: `Unrecognized ayah token "${part}" in reference "${trimmed}".`,
			};
		}
	}

	if (ayahs.length === 0) {
		return {
			ok: false,
			error: `No ayah numbers found in reference "${trimmed}".`,
		};
	}

	return { ok: true, surah, ayahs };
}

async function readCache(cachePath: string): Promise<QuranCache> {
	if (!existsSync(cachePath)) return {};
	const rawText = await readFile(cachePath, "utf8");
	const rawJson: unknown = JSON.parse(rawText);
	return QuranCacheSchema.parse(rawJson);
}

async function writeCache(cachePath: string, cache: QuranCache): Promise<void> {
	await mkdir(dirname(cachePath), { recursive: true });
	const sortedEntries = Object.entries(cache).sort(([a], [b]) =>
		a.localeCompare(b, undefined, { numeric: true }),
	);
	await writeFile(
		cachePath,
		`${JSON.stringify(Object.fromEntries(sortedEntries), null, 2)}\n`,
		"utf8",
	);
}

async function fetchVerseFromApi(verseKey: string): Promise<QuranComVerse> {
	const url = `${QURAN_COM_UTHMANI_ENDPOINT}?verse_key=${encodeURIComponent(verseKey)}`;
	const response = await fetch(url, {
		headers: { Accept: "application/json" },
	});

	if (!response.ok) {
		throw new Error(
			`Quran.com API error for ${verseKey}: HTTP ${response.status} ${response.statusText}`,
		);
	}

	const rawPayload: unknown = await response.json();
	const parsed = QuranComUthmaniResponseSchema.parse(rawPayload);
	const exact = parsed.verses.find((v) => v.verse_key === verseKey);
	if (!exact) {
		throw new Error(
			`Quran.com API response for ${verseKey} did not contain matching verse_key.`,
		);
	}
	return exact;
}

export async function fetchUthmaniVerses(
	surah: number,
	ayahs: number[],
	options: FetchQuranOptions = {},
): Promise<QuranComVerse[]> {
	const cachePath =
		options.cachePath === undefined
			? DEFAULT_QURAN_CACHE_PATH
			: options.cachePath;
	const cache: QuranCache = cachePath ? await readCache(cachePath) : {};
	let cacheDirty = false;

	const verses: QuranComVerse[] = [];
	for (const ayah of ayahs) {
		const key = `${surah}:${ayah}`;
		let verse = options.refresh ? undefined : cache[key];
		if (!verse) {
			verse = await fetchVerseFromApi(key);
			cache[key] = verse;
			cacheDirty = true;
		}
		verses.push(verse);
	}

	if (cachePath && cacheDirty) {
		await writeCache(cachePath, cache);
	}

	return verses;
}

/**
 * Strips mushaf page-division ornaments (e.g. Rub El Hizb `۞`, U+06DE) that
 * Quran.com includes on quarter-hizb boundary verses but do not belong in
 * standalone article quote boxes.
 */
function cleanMushafQuoteText(text: string): string {
	return text.replace(/\u06DE\s*/g, "").trim();
}

/**
 * Formats one or more Uthmani verses into a single display string.
 * Single ayah: bare Uthmani text.
 * Multiple ayahs: each ayah followed by Arabic-Indic end-of-ayah marker ﴿١١﴾.
 */
export function formatUthmaniQuote(verses: QuranComVerse[]): string {
	if (verses.length === 1) {
		return cleanMushafQuoteText(verses[0].text_uthmani);
	}
	return verses
		.map((v) => {
			const ayahNum = Number(v.verse_key.split(":")[1]);
			return `${cleanMushafQuoteText(v.text_uthmani)} ﴿${toArabicIndicNumber(ayahNum)}﴾`;
		})
		.join(" ");
}

export async function fetchUthmaniByReference(
	reference: string,
	options: FetchQuranOptions = {},
): Promise<{ verses: QuranComVerse[]; formattedArabic: string }> {
	const parsed = parseQuranReference(reference);
	if (!parsed.ok) {
		throw new Error(parsed.error);
	}
	const verses = await fetchUthmaniVerses(parsed.surah, parsed.ayahs, options);
	return {
		verses,
		formattedArabic: formatUthmaniQuote(verses),
	};
}
