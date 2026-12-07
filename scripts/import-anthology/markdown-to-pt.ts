import type {
	Blockquote,
	Code,
	FootnoteDefinition,
	Heading,
	List,
	ListItem,
	Paragraph,
	PhrasingContent,
	Root,
	RootContent,
	Table,
} from "mdast";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";

export interface ArticleFrontmatter {
	chapter: string;
	title: string;
	slug: string;
	subheadline?: string;
	excerpt: string;
	authorSlug: string;
	editionSlug?: string;
	categories: string[];
	tags: string[];
	publishedAt?: string;
	bookPages?: string;
	sourceFootnotes?: string;
	featuredImage?: string;
	featuredImageAlt?: string;
	authorAvatar?: string;
}

export interface PortableTextSpan {
	_type: "span";
	_key: string;
	text: string;
	marks: string[];
}

export interface LinkMarkDef {
	_type: "link";
	_key: string;
	href: string;
	openInNewTab: boolean;
}

export interface FootnoteMarkDef {
	_type: "footnote";
	_key: string;
	text: string;
}

export type PortableTextMarkDef = LinkMarkDef | FootnoteMarkDef;

export interface PortableTextBlock {
	_type: "block";
	_key: string;
	style: "normal" | "h2" | "h3" | "h4" | "blockquote";
	children: PortableTextSpan[];
	markDefs: PortableTextMarkDef[];
	listItem?: "bullet" | "number";
	level?: number;
}

export interface AyatQuoteBlock {
	_type: "ayatQuote";
	_key: string;
	arabic: string;
	translation?: string;
	reference: string;
}

export interface TableCellBlock {
	_type: "cell";
	_key: string;
	value: PortableTextBlock[];
}

export interface TableRowBlock {
	_type: "row";
	_key: string;
	cells: TableCellBlock[];
}

export interface TableBlock {
	_type: "table";
	_key: string;
	headerRows: number;
	rows: TableRowBlock[];
}

export type ArticleBodyBlock = PortableTextBlock | AyatQuoteBlock | TableBlock;

export interface ParseStats {
	words: number;
	blocks: number;
	headings: number;
	ayatQuotes: number;
	tables: number;
	footnotes: number;
}

export interface ParseResult {
	frontmatter: ArticleFrontmatter | null;
	body: ArticleBodyBlock[];
	errors: string[];
	warnings: string[];
	stats: ParseStats;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ARABIC_RE = /[\u0600-\u06FF]/;
const SOFT_HYPHEN_RE = /\u00AD/;
const BROKEN_HYPHEN_RE = /[a-zA-Z]-\s+[a-z]/;
const WATERMARK_LINE_RE = /^\s*(LENTERA|HATI)\s*$/;

const markdownProcessor = unified()
	.use(remarkParse)
	.use(remarkFrontmatter, ["yaml"])
	.use(remarkGfm);

function asNonEmptyString(value: unknown): string | null {
	return typeof value === "string" && value.trim().length > 0
		? value.trim()
		: null;
}

function asStringArray(value: unknown): string[] {
	if (!Array.isArray(value)) return [];
	return value
		.filter((item): item is string => typeof item === "string")
		.map((item) => item.trim())
		.filter(Boolean);
}

function flattenPhrasingText(nodes: PhrasingContent[]): string {
	const parts: string[] = [];
	for (const node of nodes) {
		switch (node.type) {
			case "text":
			case "inlineCode":
				parts.push(node.value);
				break;
			case "strong":
			case "emphasis":
			case "delete":
			case "link":
				parts.push(flattenPhrasingText(node.children));
				break;
			case "break":
				parts.push(" ");
				break;
			default:
				break;
		}
	}
	return parts.join("").replace(/\s+/g, " ").trim();
}

function flattenFootnoteDefinition(def: FootnoteDefinition): string {
	const chunks: string[] = [];
	for (const child of def.children) {
		if (child.type === "paragraph") {
			chunks.push(flattenPhrasingText(child.children));
		}
	}
	return chunks.join(" ").replace(/\s+/g, " ").trim();
}

function parseFrontmatter(
	rawYaml: string,
	errors: string[],
	warnings: string[],
): ArticleFrontmatter | null {
	let parsed: unknown;
	try {
		parsed = parseYaml(rawYaml);
	} catch (err) {
		errors.push(
			`Invalid YAML frontmatter: ${err instanceof Error ? err.message : String(err)}`,
		);
		return null;
	}

	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
		errors.push("YAML frontmatter must be a key-value mapping.");
		return null;
	}

	const data = parsed as Record<string, unknown>;
	const chapter = asNonEmptyString(data.chapter);
	const title = asNonEmptyString(data.title);
	const slug = asNonEmptyString(data.slug);
	const excerpt = asNonEmptyString(data.excerpt);
	const authorSlug = asNonEmptyString(data.authorSlug);

	if (!chapter) errors.push("Frontmatter missing required field: chapter");
	if (!title) errors.push("Frontmatter missing required field: title");
	if (!slug) {
		errors.push("Frontmatter missing required field: slug");
	} else if (!SLUG_RE.test(slug)) {
		errors.push(`Frontmatter slug "${slug}" must be lowercase kebab-case.`);
	}
	if (!excerpt) {
		errors.push("Frontmatter missing required field: excerpt");
	} else if (excerpt.length > 300) {
		warnings.push(
			`Frontmatter excerpt is ${excerpt.length} chars (Sanity warns above 300 chars).`,
		);
	}
	if (!authorSlug) {
		errors.push("Frontmatter missing required field: authorSlug");
	}

	const publishedAt = asNonEmptyString(data.publishedAt) ?? undefined;
	if (publishedAt && Number.isNaN(Date.parse(publishedAt))) {
		errors.push(
			`Frontmatter publishedAt "${publishedAt}" is not a valid date.`,
		);
	}

	if (!chapter || !title || !slug || !excerpt || !authorSlug) {
		return null;
	}

	return {
		chapter,
		title,
		slug,
		subheadline: asNonEmptyString(data.subheadline) ?? undefined,
		excerpt,
		authorSlug,
		editionSlug: asNonEmptyString(data.editionSlug) ?? undefined,
		categories: asStringArray(data.categories),
		tags: asStringArray(data.tags),
		publishedAt,
		bookPages: asNonEmptyString(data.bookPages) ?? undefined,
		sourceFootnotes: asNonEmptyString(data.sourceFootnotes) ?? undefined,
		featuredImage: asNonEmptyString(data.featuredImage) ?? undefined,
		featuredImageAlt: asNonEmptyString(data.featuredImageAlt) ?? undefined,
		authorAvatar: asNonEmptyString(data.authorAvatar) ?? undefined,
	};
}

function splitTrailingToken(text: string): [string, string] {
	// Attach footnote mark to the trailing word + trailing punctuation
	const match = text.match(/^(.*?)(\S+\s*)$/s);
	if (!match) return ["", text];
	return [match[1], match[2]];
}

export function parseArticleMarkdown(markdown: string): ParseResult {
	const errors: string[] = [];
	const warnings: string[] = [];

	// Raw text artifact checks before AST parsing
	const lines = markdown.split(/\r?\n/);
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (WATERMARK_LINE_RE.test(line)) {
			errors.push(`Line ${i + 1}: Possible watermark leak ("${line.trim()}").`);
		}
		if (SOFT_HYPHEN_RE.test(line)) {
			errors.push(`Line ${i + 1}: Contains invisible soft hyphen (U+00AD).`);
		}
		if (/\bTODO\b|\bFIXME\b/.test(line)) {
			errors.push(`Line ${i + 1}: Contains unresolved TODO/FIXME marker.`);
		}
	}

	const tree = markdownProcessor.parse(markdown) as Root;

	let frontmatter: ArticleFrontmatter | null = null;
	const footnoteDefs = new Map<string, string>();
	const duplicateDefIds = new Set<string>();

	for (const node of tree.children) {
		if (node.type === "yaml") {
			frontmatter = parseFrontmatter(node.value, errors, warnings);
		} else if (node.type === "footnoteDefinition") {
			const id = node.identifier.trim();
			const text = flattenFootnoteDefinition(node);
			if (footnoteDefs.has(id)) {
				duplicateDefIds.add(id);
			} else if (!text) {
				errors.push(`Footnote definition [^${id}] is empty.`);
			} else {
				footnoteDefs.set(id, text);
			}
		}
	}

	if (!frontmatter && errors.length === 0) {
		errors.push("Missing YAML frontmatter block at start of file.");
	}
	for (const dup of duplicateDefIds) {
		errors.push(`Duplicate footnote definition [^${dup}].`);
	}

	const body: ArticleBodyBlock[] = [];
	const referencedIds: string[] = [];
	let blockCounter = 0;
	let headingCount = 0;
	let ayatCount = 0;
	let tableCount = 0;
	let wordCount = 0;

	function nextBlockKey(prefix = "blk"): string {
		blockCounter += 1;
		return `${prefix}-${blockCounter}`;
	}

	function buildTextBlock(
		style: PortableTextBlock["style"],
		phrasing: PhrasingContent[],
		listOptions?: { listItem: "bullet" | "number"; level: number },
	): PortableTextBlock {
		const spans: PortableTextSpan[] = [];
		const markDefs: PortableTextMarkDef[] = [];
		let spanCounter = 0;
		let linkCounter = 0;

		const pushSpan = (text: string, marks: string[]) => {
			if (text.length === 0) return;
			const prev = spans[spans.length - 1];
			if (
				prev &&
				prev.marks.length === marks.length &&
				prev.marks.every((m, idx) => m === marks[idx])
			) {
				prev.text += text;
				return;
			}
			spanCounter += 1;
			spans.push({
				_type: "span",
				_key: `sp-${blockCounter + 1}-${spanCounter}`,
				text,
				marks: [...marks],
			});
		};

		const walkPhrasing = (nodes: PhrasingContent[], activeMarks: string[]) => {
			for (const node of nodes) {
				switch (node.type) {
					case "text": {
						const cleaned = node.value.replace(/\r?\n/g, " ");
						if (BROKEN_HYPHEN_RE.test(cleaned)) {
							warnings.push(
								`Possible broken line-end hyphen in text: "${cleaned.slice(0, 80)}"`,
							);
						}
						pushSpan(cleaned, activeMarks);
						break;
					}
					case "strong":
						walkPhrasing(node.children, [...activeMarks, "strong"]);
						break;
					case "emphasis":
						walkPhrasing(node.children, [...activeMarks, "em"]);
						break;
					case "inlineCode":
						pushSpan(node.value, [...activeMarks, "code"]);
						break;
					case "break":
						pushSpan("\n", activeMarks);
						break;
					case "link": {
						linkCounter += 1;
						const key = `lnk-${blockCounter + 1}-${linkCounter}`;
						markDefs.push({
							_type: "link",
							_key: key,
							href: node.url,
							openInNewTab: true,
						});
						walkPhrasing(node.children, [...activeMarks, key]);
						break;
					}
					case "footnoteReference": {
						const id = node.identifier.trim();
						referencedIds.push(id);
						const fnText = footnoteDefs.get(id);
						if (!fnText) {
							errors.push(
								`Footnote reference [^${id}] has no matching definition.`,
							);
							break;
						}
						const fnKey = `fn-${id}`;
						markDefs.push({
							_type: "footnote",
							_key: fnKey,
							text: fnText,
						});

						// Attach footnote annotation to trailing word/punctuation of the preceding span
						const prev = spans[spans.length - 1];
						if (prev && prev.text.trim().length > 0) {
							const [prefix, tail] = splitTrailingToken(prev.text);
							if (prefix.length > 0) {
								prev.text = prefix;
								spanCounter += 1;
								spans.push({
									_type: "span",
									_key: `sp-${blockCounter + 1}-${spanCounter}`,
									text: tail,
									marks: [...prev.marks, fnKey],
								});
							} else {
								prev.marks = [...prev.marks, fnKey];
							}
						} else {
							warnings.push(
								`Footnote [^${id}] appears with no preceding text in its block.`,
							);
							pushSpan(`[${id}]`, [...activeMarks, fnKey]);
						}
						break;
					}
					case "delete":
						warnings.push(
							"Strikethrough (~~text~~) is not configured in Sanity portableText; keeping plain text.",
						);
						walkPhrasing(node.children, activeMarks);
						break;
					default:
						warnings.push(
							`Unsupported inline Markdown node "${node.type}" was skipped.`,
						);
						break;
				}
			}
		};

		walkPhrasing(phrasing, []);

		if (spans.length === 0) {
			spanCounter += 1;
			spans.push({
				_type: "span",
				_key: `sp-${blockCounter + 1}-${spanCounter}`,
				text: "",
				marks: [],
			});
		}

		for (const span of spans) {
			const words = span.text.trim().split(/\s+/).filter(Boolean);
			wordCount += words.length;
		}

		const block: PortableTextBlock = {
			_type: "block",
			_key: nextBlockKey("blk"),
			style,
			children: spans,
			markDefs,
		};

		if (listOptions) {
			block.listItem = listOptions.listItem;
			block.level = listOptions.level;
		}

		return block;
	}

	function parseAyatCodeBlock(node: Code): AyatQuoteBlock | null {
		let parsed: unknown;
		try {
			parsed = parseYaml(node.value);
		} catch (err) {
			errors.push(
				`Invalid YAML in \`\`\`ayat block: ${err instanceof Error ? err.message : String(err)}`,
			);
			return null;
		}

		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			errors.push("```ayat block must be a YAML mapping.");
			return null;
		}

		const data = parsed as Record<string, unknown>;
		const reference = asNonEmptyString(data.reference);
		const arabic = asNonEmptyString(data.arabic);
		const translation = asNonEmptyString(data.translation) ?? undefined;

		if (!reference) {
			errors.push("```ayat block missing required field: reference");
		}
		if (!arabic) {
			errors.push(
				`\`\`\`ayat block (${reference ?? "unknown"}) missing required field: arabic`,
			);
		} else if (!ARABIC_RE.test(arabic)) {
			errors.push(
				`\`\`\`ayat block (${reference ?? "unknown"}) arabic field does not contain Arabic script.`,
			);
		}
		if (!translation) {
			warnings.push(
				`\`\`\`ayat block (${reference ?? "unknown"}) has no translation.`,
			);
		}

		if (!reference || !arabic) return null;

		ayatCount += 1;
		return {
			_type: "ayatQuote",
			_key: nextBlockKey("ayat"),
			arabic,
			...(translation ? { translation } : {}),
			reference,
		};
	}

	function walkList(list: List, level: number) {
		const listItem = list.ordered ? "number" : "bullet";
		for (const item of list.children as ListItem[]) {
			for (const child of item.children) {
				if (child.type === "paragraph") {
					body.push(
						buildTextBlock("normal", child.children, { listItem, level }),
					);
				} else if (child.type === "list") {
					walkList(child, level + 1);
				} else {
					warnings.push(
						`Unsupported child "${child.type}" inside list item was skipped.`,
					);
				}
			}
		}
	}

	function walkBlockquote(quote: Blockquote) {
		for (const child of quote.children) {
			if (child.type === "paragraph") {
				body.push(buildTextBlock("blockquote", child.children));
			} else {
				warnings.push(
					`Unsupported child "${child.type}" inside blockquote was skipped.`,
				);
			}
		}
	}

	function parseTableNode(node: Table): TableBlock | null {
		if (!node.children || node.children.length === 0) {
			warnings.push("Empty Markdown table was skipped.");
			return null;
		}
		const tableKey = nextBlockKey("tbl");
		const rows: TableRowBlock[] = node.children.map((row, rowIdx) => ({
			_type: "row",
			_key: `${tableKey}-r${rowIdx + 1}`,
			cells: row.children.map((cell, cellIdx) => ({
				_type: "cell",
				_key: `${tableKey}-r${rowIdx + 1}-c${cellIdx + 1}`,
				value: [buildTextBlock("normal", cell.children)],
			})),
		}));
		tableCount += 1;
		return {
			_type: "table",
			_key: tableKey,
			headerRows: 1,
			rows,
		};
	}

	function walkRootNode(node: RootContent) {
		switch (node.type) {
			case "yaml":
			case "footnoteDefinition":
				return;
			case "heading": {
				const h = node as Heading;
				if (h.depth === 1) {
					errors.push(
						`Do not include H1 ("# ${flattenPhrasingText(h.children)}") in body; article.title is rendered as H1.`,
					);
					return;
				}
				const style = h.depth === 2 ? "h2" : h.depth === 3 ? "h3" : "h4";
				if (h.depth > 4) {
					warnings.push(
						`Heading level H${h.depth} clamped to H4 to match Sanity portableText schema.`,
					);
				}
				headingCount += 1;
				body.push(buildTextBlock(style, h.children));
				return;
			}
			case "paragraph":
				body.push(buildTextBlock("normal", (node as Paragraph).children));
				return;
			case "blockquote":
				walkBlockquote(node as Blockquote);
				return;
			case "list":
				walkList(node as List, 1);
				return;
			case "table": {
				const tableBlock = parseTableNode(node as Table);
				if (tableBlock) body.push(tableBlock);
				return;
			}
			case "code": {
				const codeNode = node as Code;
				if (codeNode.lang?.trim().toLowerCase() === "ayat") {
					const block = parseAyatCodeBlock(codeNode);
					if (block) body.push(block);
				} else {
					errors.push(
						`Unsupported fenced code block (lang="${codeNode.lang ?? ""}"); Sanity portableText only supports \`\`\`ayat blocks.`,
					);
				}
				return;
			}
			case "thematicBreak":
				warnings.push("Horizontal rule (---) ignored (not in Sanity schema).");
				return;
			default:
				warnings.push(`Unsupported top-level Markdown node "${node.type}".`);
				return;
		}
	}

	for (const node of tree.children) {
		walkRootNode(node);
	}

	// Validate footnote sequential numbering (1..N) and zero orphans
	const seenRefs = new Set<string>();
	let expectedNumber = 1;
	for (const id of referencedIds) {
		if (seenRefs.has(id)) {
			errors.push(
				`Footnote [^${id}] is referenced more than once; each footnote reference must be unique.`,
			);
			continue;
		}
		seenRefs.add(id);
		if (id !== String(expectedNumber)) {
			errors.push(
				`Footnotes must be numbered sequentially starting from 1: expected [^${expectedNumber}] but found [^${id}].`,
			);
		}
		expectedNumber += 1;
	}

	for (const [id, text] of footnoteDefs.entries()) {
		if (!seenRefs.has(id)) {
			errors.push(`Orphaned footnote definition [^${id}] is never referenced.`);
		}
		if (/https?:\/\/\S*\s+\S*\.(org|com|id|edu|gov|net)/i.test(text)) {
			warnings.push(`Footnote [^${id}] may contain a space inside a URL.`);
		}
	}

	if (body.length === 0) {
		errors.push("Article body is empty.");
	}

	return {
		frontmatter,
		body,
		errors,
		warnings,
		stats: {
			words: wordCount,
			blocks: body.length,
			headings: headingCount,
			ayatQuotes: ayatCount,
			tables: tableCount,
			footnotes: seenRefs.size,
		},
	};
}
