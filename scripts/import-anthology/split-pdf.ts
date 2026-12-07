import { spawnSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import {
	chapterFilenameBase,
	DEFAULT_MANIFEST_PATH,
	DEFAULT_PDF_DIR,
	loadManifest,
	parseChapterFilter,
	selectChapters,
} from "./manifest.ts";

const { values } = parseArgs({
	args: process.argv.slice(2),
	options: {
		chapters: { type: "string", short: "c" },
		manifest: { type: "string", short: "m" },
		out: { type: "string", short: "o" },
		help: { type: "boolean", short: "h" },
	},
	strict: true,
});

if (values.help) {
	console.log(`Usage: bun scripts/import-anthology/split-pdf.ts [options]

Options:
  -c, --chapters <ids>   Comma-separated chapter IDs (e.g. 03,11). Defaults to all chapters.
  -m, --manifest <path>  Path to manifest.json (default: references/chapters/manifest.json)
  -o, --out <dir>        Output directory for chapter PDFs (default: references/chapters/pdf)
  -h, --help             Show this help message`);
	process.exit(0);
}

const manifest = await loadManifest(values.manifest ?? DEFAULT_MANIFEST_PATH);
const chapters = selectChapters(manifest, parseChapterFilter(values.chapters));
const sourcePdf = resolve(process.cwd(), manifest.anthology.sourcePdf);
const outDir = resolve(process.cwd(), values.out ?? DEFAULT_PDF_DIR);

await mkdir(outDir, { recursive: true });

for (const chapter of chapters) {
	const [startPdf, endPdf] = chapter.pdfPages;
	const outPath = resolve(outDir, `${chapterFilenameBase(chapter)}.pdf`);
	const proc = spawnSync(
		"qpdf",
		[sourcePdf, "--pages", ".", `${startPdf}-${endPdf}`, "--", outPath],
		{ encoding: "utf8" },
	);

	// qpdf exits 0 on success and 3 when warnings occur while still producing valid output
	if (proc.status !== 0 && proc.status !== 3) {
		const errText = (proc.stderr || proc.error?.message || "").trim();
		throw new Error(
			`qpdf failed for chapter ${chapter.id} (exit ${proc.status ?? "unknown"}): ${errText}`,
		);
	}

	const pageCount = endPdf - startPdf + 1;
	console.log(
		`[${chapter.id}] pp. ${chapter.bookPages[0]}-${chapter.bookPages[1]} (PDF ${startPdf}-${endPdf}, ${pageCount}p) -> ${outPath}`,
	);
}

console.log(`\nSplit ${chapters.length} chapter PDF(s) into ${outDir}`);
