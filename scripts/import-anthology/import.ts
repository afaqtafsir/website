import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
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
		"overwrite-avatars": { type: "boolean", default: false },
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
      --overwrite-avatars    Replace existing author avatars in Sanity when authorAvatar is set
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
const overwriteAvatars = Boolean(values["overwrite-avatars"]);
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

interface SanityAuthorDoc {
	_id: string;
	_type: "author";
	name: string;
	slug: { _type: "slug"; current: string };
	affiliation?: string;
	bio?: string;
	avatar?: {
		_type: "image";
		asset?: { _type: "reference"; _ref: string };
		alt?: string;
		crop?: Record<string, unknown>;
		hotspot?: Record<string, unknown>;
	};
	legacyId?: string;
}

interface SanityLookup {
	authors: SanityAuthorDoc[];
	editions: Array<{ _id: string; title: string; slug: string }>;
	categories: Array<{ _id: string; title: string; slug: string }>;
	tags: Array<{ _id: string; title: string; slug: string }>;
}

const lookup = await client.fetch<SanityLookup>(`{
  "authors": *[_type == "author" && !(_id in path("drafts.**"))]{
    _id, _type, name, slug, affiliation, bio, avatar, legacyId
  },
  "editions": *[_type == "edition" && !(_id in path("drafts.**"))]{_id, title, "slug": slug.current},
  "categories": *[_type == "category" && !(_id in path("drafts.**"))]{_id, title, "slug": slug.current},
  "tags": *[_type == "tag" && !(_id in path("drafts.**"))]{_id, title, "slug": slug.current}
}`);

const authorBySlug = new Map(lookup.authors.map((a) => [a.slug.current, a]));
const editionBySlug = new Map(lookup.editions.map((e) => [e.slug, e]));
const categoryBySlug = new Map(lookup.categories.map((c) => [c.slug, c]));
const tagBySlug = new Map(lookup.tags.map((t) => [t.slug, t]));

type SanityDocPayload = { _id: string; _type: string } & Record<
	string,
	unknown
>;

interface PendingArticleDoc {
	chapterId: string;
	doc: SanityDocPayload;
	featuredImagePath?: string;
	featuredImageAlt?: string;
	summary: string;
}

interface PendingAuthorDoc {
	authorId: string;
	authorName: string;
	doc: SanityDocPayload;
	avatarPath: string;
}

const docsToWrite: PendingArticleDoc[] = [];
const authorUpdatesById = new Map<string, PendingAuthorDoc>();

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

	let featuredImagePath: string | undefined;
	if (fm.featuredImage) {
		const resolvedThumb = resolve(process.cwd(), fm.featuredImage);
		if (!existsSync(resolvedThumb)) {
			console.error(
				`[FAIL] Ch. ${chapter.id}: featuredImage not found at ${fm.featuredImage}`,
			);
			hasErrors = true;
		} else {
			featuredImagePath = resolvedThumb;
		}
	}

	let avatarPath: string | undefined;
	if (fm.authorAvatar) {
		const resolvedAvatar = resolve(process.cwd(), fm.authorAvatar);
		if (!existsSync(resolvedAvatar)) {
			console.error(
				`[FAIL] Ch. ${chapter.id}: authorAvatar not found at ${fm.authorAvatar}`,
			);
			hasErrors = true;
		} else {
			avatarPath = resolvedAvatar;
		}
	}

	if (hasErrors) continue;

	const baseId = `article-aab-ch-${fm.chapter}`;
	const docId = publishDirect ? baseId : `drafts.${baseId}`;
	const publishedAt = fm.publishedAt ?? new Date().toISOString();
	const featuredImageAlt = fm.featuredImageAlt ?? fm.title;

	const doc: SanityDocPayload = {
		_id: docId,
		_type: "article",
		title: fm.title,
		slug: { _type: "slug", current: fm.slug },
		...(fm.subheadline ? { subheadline: fm.subheadline } : {}),
		excerpt: fm.excerpt,
		...(featuredImagePath
			? {
					featuredImage: {
						_type: "image",
						_sanityAsset: `image@${pathToFileURL(featuredImagePath).href}`,
						alt: featuredImageAlt,
					},
				}
			: {}),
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

	const hasExistingAvatar = Boolean(author.avatar?.asset?._ref);
	let avatarStatus = "none";
	if (avatarPath) {
		if (hasExistingAvatar && !overwriteAvatars) {
			avatarStatus = "EXISTS(skip)";
		} else {
			avatarStatus = hasExistingAvatar ? "OVERWRITE" : "WILL-UPLOAD";
			if (!authorUpdatesById.has(author._id)) {
				const updatedAuthorDoc: SanityDocPayload = {
					_id: author._id,
					_type: "author",
					name: author.name,
					slug: author.slug,
					...(author.affiliation ? { affiliation: author.affiliation } : {}),
					...(author.bio ? { bio: author.bio } : {}),
					...(author.legacyId ? { legacyId: author.legacyId } : {}),
					avatar: {
						_type: "image",
						_sanityAsset: `image@${pathToFileURL(avatarPath).href}`,
						alt: author.name,
					},
				};
				authorUpdatesById.set(author._id, {
					authorId: author._id,
					authorName: author.name,
					doc: updatedAuthorDoc,
					avatarPath,
				});
			}
		}
	}

	const thumbStatus = featuredImagePath ? "OK" : "none";
	const summary = `${docId} | "${fm.title}" | author=${author.name} | edition=${edition?.title ?? "none"} | ${parsed.stats.blocks} blocks, ${parsed.stats.ayatQuotes} ayat, ${parsed.stats.tables} tables, ${parsed.stats.footnotes} footnotes | thumb=${thumbStatus} | avatar=${avatarStatus}`;
	docsToWrite.push({
		chapterId: chapter.id,
		doc,
		featuredImagePath,
		featuredImageAlt,
		summary,
	});

	for (const warn of parsed.warnings) {
		console.warn(`  WARN [Ch. ${chapter.id}]: ${warn}`);
	}
}

if (hasErrors) {
	console.error("\nAborting import due to validation/reference errors.");
	process.exit(1);
}

const authorDocsToWrite = [...authorUpdatesById.values()];

if (ndjsonMode) {
	for (const item of authorDocsToWrite) {
		process.stdout.write(`${JSON.stringify(item.doc)}\n`);
	}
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
	for (const item of authorDocsToWrite) {
		console.log(
			`[DRY-RUN] Would update author ${item.authorId} (${item.authorName}) avatar from ${basename(item.avatarPath)}`,
		);
	}
} else if (token) {
	for (const item of authorDocsToWrite) {
		const buffer = await readFile(item.avatarPath);
		const uploaded = await client.assets.upload("image", buffer, {
			filename: basename(item.avatarPath),
		});
		const docToReplace: SanityDocPayload = {
			...item.doc,
			avatar: {
				_type: "image",
				asset: { _type: "reference", _ref: uploaded._id },
				alt: item.authorName,
			},
		};
		await client.createOrReplace(docToReplace);
		console.log(
			`[OK] Updated author ${item.authorId} (${item.authorName}) avatar`,
		);
	}
	for (const item of docsToWrite) {
		const docToReplace: SanityDocPayload = { ...item.doc };
		if (item.featuredImagePath) {
			const buffer = await readFile(item.featuredImagePath);
			const uploaded = await client.assets.upload("image", buffer, {
				filename: basename(item.featuredImagePath),
			});
			docToReplace.featuredImage = {
				_type: "image",
				asset: { _type: "reference", _ref: uploaded._id },
				alt: item.featuredImageAlt,
			};
		}
		await client.createOrReplace(docToReplace);
		console.log(`[OK] Upserted ${item.summary}`);
	}
} else {
	const allDocs = [
		...authorDocsToWrite.map((item) => item.doc),
		...docsToWrite.map((item) => item.doc),
	];
	const ndjson = `${allDocs.map((doc) => JSON.stringify(doc)).join("\n")}\n`;
	for (const item of authorDocsToWrite) {
		console.log(
			`[IMPORT] Author avatar ${item.authorId} (${item.authorName}) <- ${basename(item.avatarPath)}`,
		);
	}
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
	`\nDone (${docsToWrite.length} article${docsToWrite.length === 1 ? "" : "s"}, ${authorDocsToWrite.length} author avatar${authorDocsToWrite.length === 1 ? "" : "s"}).`,
);
