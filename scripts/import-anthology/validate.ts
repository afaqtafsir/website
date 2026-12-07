import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import {
	chapterFilenameBase,
	DEFAULT_MANIFEST_PATH,
	DEFAULT_MD_DIR,
	loadManifest,
	parseChapterFilter,
	selectChapters,
} from "./manifest.ts";
import { parseArticleMarkdown } from "./markdown-to-pt.ts";

const { values } = parseArgs({
	args: process.argv.slice(2),
	options: {
		chapters: { type: "string", short: "c" },
		manifest: { type: "string", short: "m" },
		dir: { type: "string", short: "d" },
		help: { type: "boolean", short: "h" },
	},
	strict: true,
});

if (values.help) {
	console.log(`Usage: bun scripts/import-anthology/validate.ts [options]

Options:
  -c, --chapters <ids>   Comma-separated chapter IDs (e.g. 03,11). Defaults to all existing .md files.
  -m, --manifest <path>  Path to manifest.json (default: references/chapters/manifest.json)
  -d, --dir <dir>        Directory containing chapter .md files (default: references/chapters/md)
  -h, --help             Show this help message`);
	process.exit(0);
}

const manifest = await loadManifest(values.manifest ?? DEFAULT_MANIFEST_PATH);
const filter = parseChapterFilter(values.chapters);
const selected = selectChapters(manifest, filter);
const mdDir = resolve(process.cwd(), values.dir ?? DEFAULT_MD_DIR);

let checkedCount = 0;
let totalErrors = 0;
let totalWarnings = 0;

for (const chapter of selected) {
	const filePath = resolve(mdDir, `${chapterFilenameBase(chapter)}.md`);
	if (!existsSync(filePath)) {
		if (filter) {
			console.error(
				`[FAIL] Chapter ${chapter.id}: Markdown file not found at ${filePath}`,
			);
			totalErrors += 1;
		}
		continue;
	}

	checkedCount += 1;
	const raw = await readFile(filePath, "utf8");
	const result = parseArticleMarkdown(raw);

	if (result.frontmatter) {
		if (result.frontmatter.chapter !== chapter.id) {
			result.errors.push(
				`Frontmatter chapter "${result.frontmatter.chapter}" does not match manifest ID "${chapter.id}".`,
			);
		}
		if (result.frontmatter.slug !== chapter.slug) {
			result.warnings.push(
				`Frontmatter slug "${result.frontmatter.slug}" differs from manifest slug "${chapter.slug}".`,
			);
		}
		if (
			chapter.authorSlug &&
			result.frontmatter.authorSlug !== chapter.authorSlug
		) {
			result.warnings.push(
				`Frontmatter authorSlug "${result.frontmatter.authorSlug}" differs from manifest authorSlug "${chapter.authorSlug}".`,
			);
		}
		if (result.frontmatter.featuredImage) {
			const thumbPath = resolve(
				process.cwd(),
				result.frontmatter.featuredImage,
			);
			if (!existsSync(thumbPath)) {
				result.errors.push(
					`Frontmatter featuredImage not found at ${result.frontmatter.featuredImage}`,
				);
			}
		}
		if (result.frontmatter.authorAvatar) {
			const avatarPath = resolve(
				process.cwd(),
				result.frontmatter.authorAvatar,
			);
			if (!existsSync(avatarPath)) {
				result.errors.push(
					`Frontmatter authorAvatar not found at ${result.frontmatter.authorAvatar}`,
				);
			}
		}
	}

	const status = result.errors.length === 0 ? "OK" : "FAIL";
	console.log(
		`[${status}] Ch. ${chapter.id} | ${result.stats.words} words | ${result.stats.blocks} blocks | ${result.stats.headings} headings | ${result.stats.ayatQuotes} ayat | ${result.stats.tables} tables | ${result.stats.footnotes} footnotes`,
	);

	for (const err of result.errors) {
		console.error(`  ERROR: ${err}`);
	}
	for (const warn of result.warnings) {
		console.warn(`  WARN:  ${warn}`);
	}

	totalErrors += result.errors.length;
	totalWarnings += result.warnings.length;
}

if (checkedCount === 0 && totalErrors === 0) {
	console.error(`No chapter Markdown files found in ${mdDir}`);
	process.exit(1);
}

console.log(
	`\nValidated ${checkedCount} chapter(s): ${totalErrors} error(s), ${totalWarnings} warning(s).`,
);
process.exit(totalErrors > 0 ? 1 : 0);
