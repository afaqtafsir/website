import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import { z } from "zod";
import {
	fetchUthmaniByReference,
	parseQuranReference,
} from "../lib/quran-com.ts";
import {
	chapterFilenameBase,
	DEFAULT_MANIFEST_PATH,
	DEFAULT_MD_DIR,
	loadManifest,
	parseChapterFilter,
	selectChapters,
} from "./manifest.ts";

const AyatBlockSchema = z.object({
	reference: z.string().min(1),
	arabic: z.string().optional(),
	translation: z.string().optional(),
	partial: z.boolean().optional(),
});

const ELLIPSIS_EDGE_RE = /^(?:\.{3}|…)\s*|\s*(?:\.{3}|…)$/g;

const AYAT_FENCE_RE = /```ayat\r?\n([\s\S]*?)```/g;

const { values } = parseArgs({
	args: process.argv.slice(2),
	options: {
		chapters: { type: "string", short: "c" },
		check: { type: "boolean", default: false },
		refresh: { type: "boolean", default: false },
		manifest: { type: "string", short: "m" },
		dir: { type: "string", short: "d" },
		help: { type: "boolean", short: "h" },
	},
	strict: true,
});

if (values.help) {
	console.log(`Usage: bun scripts/import-anthology/sync-ayat.ts [options]

Fetches authoritative Uthmani Arabic text from Quran.com API v4 (validated with Zod)
for every \`\`\`ayat block in the selected Markdown files.

Options:
  -c, --chapters <ids>   Comma-separated chapter IDs (e.g. 03,11). Defaults to all existing .md files.
      --check            Verify only; exit non-zero if any ayat block differs from Quran.com Uthmani.
      --refresh          Bypass local cache and re-fetch from Quran.com API v4.
  -m, --manifest <path>  Path to manifest.json (default: references/chapters/manifest.json)
  -d, --dir <dir>        Directory containing chapter .md files (default: references/chapters/md)
  -h, --help             Show this help message`);
	process.exit(0);
}

const manifest = await loadManifest(values.manifest ?? DEFAULT_MANIFEST_PATH);
const filter = parseChapterFilter(values.chapters);
const selected = selectChapters(manifest, filter);
const mdDir = resolve(process.cwd(), values.dir ?? DEFAULT_MD_DIR);
const checkOnly = Boolean(values.check);
const refresh = Boolean(values.refresh);

function formatAyatBlockYaml(block: {
	reference: string;
	arabic: string;
	translation?: string;
}): string {
	const ordered: Record<string, string> = {
		reference: block.reference,
		arabic: block.arabic,
	};
	if (block.translation !== undefined) {
		ordered.translation = block.translation;
	}
	return stringifyYaml(ordered, {
		defaultStringType: "QUOTE_DOUBLE",
		lineWidth: 0,
	}).trimEnd();
}

let filesChecked = 0;
let totalBlocks = 0;
let changedBlocks = 0;
let hasErrors = false;

for (const chapter of selected) {
	const filePath = resolve(mdDir, `${chapterFilenameBase(chapter)}.md`);
	if (!existsSync(filePath)) {
		if (filter) {
			console.error(`[FAIL] Ch. ${chapter.id}: File not found at ${filePath}`);
			hasErrors = true;
		}
		continue;
	}

	filesChecked += 1;
	const original = await readFile(filePath, "utf8");
	const matches = [...original.matchAll(AYAT_FENCE_RE)];

	if (matches.length === 0) {
		console.log(`[OK] Ch. ${chapter.id}: 0 ayat blocks`);
		continue;
	}

	let updated = original;
	let fileChanged = false;

	// Replace from back to front so string indices remain valid
	for (let i = matches.length - 1; i >= 0; i--) {
		const m = matches[i];
		const fullMatch = m[0];
		const yamlBody = m[1];
		const startIndex = m.index ?? 0;

		const rawYaml: unknown = parseYaml(yamlBody);
		const parsedBlock = AyatBlockSchema.safeParse(rawYaml);
		if (!parsedBlock.success) {
			console.error(
				`[FAIL] Ch. ${chapter.id} ayat #${i + 1}: Invalid ayat YAML: ${parsedBlock.error.message}`,
			);
			hasErrors = true;
			continue;
		}

		const block = parsedBlock.data;
		const refCheck = parseQuranReference(block.reference);
		if (!refCheck.ok) {
			console.error(
				`[FAIL] Ch. ${chapter.id} ayat #${i + 1}: ${refCheck.error}`,
			);
			hasErrors = true;
			continue;
		}

		totalBlocks += 1;
		const { formattedArabic } = await fetchUthmaniByReference(block.reference, {
			refresh,
		});

		const currentArabic = block.arabic?.trim() ?? "";

		if (block.partial) {
			const coreArabic = currentArabic.replace(ELLIPSIS_EDGE_RE, "").trim();
			if (coreArabic.length > 0 && formattedArabic.includes(coreArabic)) {
				console.log(
					`[MATCH] Ch. ${chapter.id} | ${block.reference} (partial matches Quran.com Uthmani)`,
				);
			} else {
				console.error(
					`[FAIL] Ch. ${chapter.id} | ${block.reference} (partial excerpt is not a verbatim slice of Quran.com Uthmani)`,
				);
				console.error(`  partial: ${currentArabic || "(empty)"}`);
				console.error(`  full:    ${formattedArabic}`);
				hasErrors = true;
			}
			continue;
		}

		if (currentArabic !== formattedArabic) {
			changedBlocks += 1;
			fileChanged = true;
			const action = checkOnly ? "DIFF" : "SYNC";
			console.log(`[${action}] Ch. ${chapter.id} | ${block.reference}`);
			console.log(`  before: ${currentArabic || "(empty)"}`);
			console.log(`  after:  ${formattedArabic}`);

			if (!checkOnly) {
				const newYaml = formatAyatBlockYaml({
					reference: block.reference,
					arabic: formattedArabic,
					translation: block.translation,
				});
				const replacement = `\`\`\`ayat\n${newYaml}\n\`\`\``;
				updated =
					updated.slice(0, startIndex) +
					replacement +
					updated.slice(startIndex + fullMatch.length);
			}
		} else {
			console.log(
				`[MATCH] Ch. ${chapter.id} | ${block.reference} (matches Quran.com Uthmani)`,
			);
		}
	}

	if (!checkOnly && fileChanged) {
		await writeFile(filePath, updated, "utf8");
	}
}

if (filesChecked === 0 && !hasErrors) {
	console.error(`No chapter Markdown files found in ${mdDir}`);
	process.exit(1);
}

console.log(
	`\nChecked ${filesChecked} chapter(s), ${totalBlocks} ayat block(s): ${changedBlocks} ${checkOnly ? "out of sync" : "synced"}.`,
);

if (hasErrors || (checkOnly && changedBlocks > 0)) {
	process.exit(1);
}
