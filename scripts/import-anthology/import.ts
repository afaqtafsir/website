import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@sanity/client";
import {
	chapterFilenameBase,
	DEFAULT_MANIFEST_PATH,
	DEFAULT_MD_DIR,
	loadManifest,
	parseChapterFilter,
	selectChapters,
} from "./manifest.ts";
import { parseArticleMarkdown } from "./markdown-to-pt.ts";

const PROJECT_ID = process.env.PUBLIC_SANITY_PROJECT_ID || "z7qbny72";
const API_VERSION = "2026-02-01";

const { values } = parseArgs({
	args: process.argv.slice(2),
	options: {
		chapters: { type: "string", short: "c" },
		dataset: { type: "string", default: "staging" },
		"dry-run": { type: "boolean", default: false },
		ndjson: { type: "boolean", default: false },
		publish: { type: "boolean", default: false },
		manifest: { type: "string", short: "m" },
		dir: { type: "string", short: "d" },
		help: { type: "boolean", short: "h" },
	},
	strict: true,
});

if (values.help) {
	console.log(`Usage: bun scripts/import-anthology/import.ts --chapters 03,11 [options]

Options:
  -c, --chapters <ids>       Comma-separated chapter IDs to import (e.g. 03,11)
      --dataset <name>       Target Sanity dataset: staging (default) or production
      --dry-run              Validate Markdown and verify Sanity references without writing
      --ndjson               Print validated Sanity documents as NDJSON to stdout without writing
      --publish              Write directly to published ID instead of drafts.<id> (default: draft)
  -m, --manifest <path>      Path to manifest.json (default: references/chapters/manifest.json)
  -d, --dir <dir>            Directory containing chapter .md files (default: references/chapters/md)
  -h, --help                 Show this help message

Authentication:
  By default, uploads via \`sanity datasets import\` using your existing \`sanity login\` session.
  If SANITY_API_WRITE_TOKEN (or SANITY_AUTH_TOKEN) is set, uses @sanity/client directly.`);
	process.exit(0);
}

const dataset = values.dataset;
if (dataset !== "staging" && dataset !== "production") {
	console.error(
		`Invalid --dataset "${dataset}". Must be "staging" or "production".`,
	);
	process.exit(1);
}

const dryRun = Boolean(values["dry-run"]);
const ndjsonMode = Boolean(values.ndjson);
const publishDirect = Boolean(values.publish);
const token =
	process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN;

const manifest = await loadManifest(values.manifest ?? DEFAULT_MANIFEST_PATH);
const filter = parseChapterFilter(values.chapters);
if (!filter) {
	console.error(
		"Specify --chapters <ids> explicitly (e.g. --chapters 03,11) to avoid unintended bulk imports.",
	);
	process.exit(1);
}

const selected = selectChapters(manifest, filter);
const mdDir = resolve(process.cwd(), values.dir ?? DEFAULT_MD_DIR);

const client = createClient({
	projectId: PROJECT_ID,
	dataset,
	apiVersion: API_VERSION,
	useCdn: false,
	token,
});

interface SanityLookup {
	authors: Array<{ _id: string; name: string; slug: string }>;
	editions: Array<{ _id: string; title: string; slug: string }>;
	categories: Array<{ _id: string; title: string; slug: string }>;
	tags: Array<{ _id: string; title: string; slug: string }>;
}

const lookup = await client.fetch<SanityLookup>(`{
  "authors": *[_type == "author" && !(_id in path("drafts.**"))]{_id, name, "slug": slug.current},
  "editions": *[_type == "edition" && !(_id in path("drafts.**"))]{_id, title, "slug": slug.current},
  "categories": *[_type == "category" && !(_id in path("drafts.**"))]{_id, title, "slug": slug.current},
  "tags": *[_type == "tag" && !(_id in path("drafts.**"))]{_id, title, "slug": slug.current}
}`);

const authorBySlug = new Map(lookup.authors.map((a) => [a.slug, a]));
const editionBySlug = new Map(lookup.editions.map((e) => [e.slug, e]));
const categoryBySlug = new Map(lookup.categories.map((c) => [c.slug, c]));
const tagBySlug = new Map(lookup.tags.map((t) => [t.slug, t]));

const docsToWrite: Array<{
	chapterId: string;
	doc: Record<string, unknown>;
	summary: string;
}> = [];

let hasErrors = false;

for (const chapter of selected) {
	const filePath = resolve(mdDir, `${chapterFilenameBase(chapter)}.md`);
	if (!existsSync(filePath)) {
		console.error(`[FAIL] Ch. ${chapter.id}: File not found at ${filePath}`);
		hasErrors = true;
		continue;
	}

	const raw = await readFile(filePath, "utf8");
	const parsed = parseArticleMarkdown(raw);

	if (parsed.errors.length > 0 || !parsed.frontmatter) {
		console.error(`[FAIL] Ch. ${chapter.id}: Markdown validation failed:`);
		for (const err of parsed.errors) console.error(`  ERROR: ${err}`);
		hasErrors = true;
		continue;
	}

	const fm = parsed.frontmatter;
	const author = authorBySlug.get(fm.authorSlug);
	if (!author) {
		console.error(
			`[FAIL] Ch. ${chapter.id}: Author slug "${fm.authorSlug}" not found in "${dataset}" dataset.`,
		);
		hasErrors = true;
		continue;
	}

	const editionSlug = fm.editionSlug ?? manifest.anthology.editionSlug;
	const edition = editionSlug ? editionBySlug.get(editionSlug) : undefined;
	if (editionSlug && !edition) {
		console.error(
			`[FAIL] Ch. ${chapter.id}: Edition slug "${editionSlug}" not found in "${dataset}" dataset.`,
		);
		hasErrors = true;
		continue;
	}

	const categoryRefs: Array<{
		_type: "reference";
		_ref: string;
		_key: string;
	}> = [];
	for (const slug of fm.categories) {
		const cat = categoryBySlug.get(slug);
		if (!cat) {
			console.error(
				`[FAIL] Ch. ${chapter.id}: Category slug "${slug}" not found in "${dataset}" dataset.`,
			);
			hasErrors = true;
		} else {
			categoryRefs.push({
				_type: "reference",
				_ref: cat._id,
				_key: `cat-${slug}`,
			});
		}
	}

	const tagRefs: Array<{ _type: "reference"; _ref: string; _key: string }> = [];
	for (const slug of fm.tags) {
		const tag = tagBySlug.get(slug);
		if (!tag) {
			console.error(
				`[FAIL] Ch. ${chapter.id}: Tag slug "${slug}" not found in "${dataset}" dataset.`,
			);
			hasErrors = true;
		} else {
			tagRefs.push({
				_type: "reference",
				_ref: tag._id,
				_key: `tag-${slug}`,
			});
		}
	}

	if (hasErrors) continue;

	const baseId = `article-aab-ch-${fm.chapter}`;
	const docId = publishDirect ? baseId : `drafts.${baseId}`;
	const publishedAt = fm.publishedAt ?? new Date().toISOString();

	const doc: Record<string, unknown> = {
		_id: docId,
		_type: "article",
		title: fm.title,
		slug: { _type: "slug", current: fm.slug },
		...(fm.subheadline ? { subheadline: fm.subheadline } : {}),
		excerpt: fm.excerpt,
		body: parsed.body,
		publishedAt,
		authors: [
			{
				_type: "reference",
				_ref: author._id,
				_key: `author-${fm.authorSlug}`,
			},
		],
		...(categoryRefs.length > 0 ? { categories: categoryRefs } : {}),
		...(tagRefs.length > 0 ? { tags: tagRefs } : {}),
		...(edition ? { edition: { _type: "reference", _ref: edition._id } } : {}),
		heroSlot: "none",
		isFeatured: false,
		legacyId: `aab-ch-${fm.chapter}`,
	};

	const summary = `${docId} | "${fm.title}" | author=${author.name} | edition=${edition?.title ?? "none"} | ${parsed.stats.blocks} blocks, ${parsed.stats.ayatQuotes} ayat, ${parsed.stats.tables} tables, ${parsed.stats.footnotes} footnotes`;
	docsToWrite.push({ chapterId: chapter.id, doc, summary });

	for (const warn of parsed.warnings) {
		console.warn(`  WARN [Ch. ${chapter.id}]: ${warn}`);
	}
}

if (hasErrors) {
	console.error("\nAborting import due to validation/reference errors.");
	process.exit(1);
}

if (ndjsonMode) {
	for (const item of docsToWrite) {
		process.stdout.write(`${JSON.stringify(item.doc)}\n`);
	}
	process.exit(0);
}

const transport = dryRun
	? "DRY-RUN"
	: token
		? "API-TOKEN"
		: "SANITY-CLI-SESSION";
console.log(
	`\nTarget: project=${PROJECT_ID}, dataset=${dataset}, mode=${publishDirect ? "PUBLISH" : "DRAFT"}, via=${transport}`,
);

if (dryRun) {
	for (const item of docsToWrite) {
		console.log(`[DRY-RUN] Would upsert ${item.summary}`);
	}
} else if (token) {
	for (const item of docsToWrite) {
		await client.createOrReplace(
			item.doc as { _id: string; _type: string } & Record<string, unknown>,
		);
		console.log(`[OK] Upserted ${item.summary}`);
	}
} else {
	const ndjson = `${docsToWrite.map((item) => JSON.stringify(item.doc)).join("\n")}\n`;
	for (const item of docsToWrite) {
		console.log(`[IMPORT] ${item.summary}`);
	}
	const tempDir = await mkdtemp(join(tmpdir(), "sanity-anthology-"));
	const tempFile = join(tempDir, `import-${dataset}.ndjson`);
	try {
		await writeFile(tempFile, ndjson, "utf8");
		const proc = spawnSync(
			"bunx",
			[
				"--cwd",
				"studio",
				"sanity",
				"datasets",
				"import",
				"-d",
				dataset,
				"--replace",
				tempFile,
			],
			{
				stdio: "inherit",
			},
		);
		if (proc.status !== 0) {
			console.error(
				`\nSanity CLI import failed (exit ${proc.status ?? "unknown"}). If not logged in, run: bunx --cwd studio sanity login`,
			);
			process.exit(proc.status ?? 1);
		}
	} finally {
		await rm(tempDir, { recursive: true, force: true });
	}
}

console.log(
	`\nDone (${docsToWrite.length} article${docsToWrite.length === 1 ? "" : "s"}).`,
);
