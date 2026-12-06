const WORDS_PER_MINUTE = 200;
const CJK_CHARACTERS_PER_MINUTE = 500;
const WHITESPACE_REGEX = /\s+/;
const CJK_CHARACTER_REGEX =
	/\p{Script=Han}|\p{Script=Hangul}|\p{Script=Hiragana}|\p{Script=Katakana}/gu;

export interface PortableTextBlockLike {
	_type: string;
	children?: Array<{
		_type?: string;
		text?: string;
	}>;
}

function isTextBlock(
	block: PortableTextBlockLike,
): block is PortableTextBlockLike & {
	_type: "block";
	children: Array<{ _type?: string; text?: string }>;
} {
	return block._type === "block" && Array.isArray(block.children);
}

function countWords(text: string): number {
	return text.split(WHITESPACE_REGEX).filter(Boolean).length;
}

function countCjkCharacters(text: string): number {
	return text.match(CJK_CHARACTER_REGEX)?.length ?? 0;
}

/**
 * Extract plain text from Portable Text blocks
 */
export function extractText(
	blocks: PortableTextBlockLike[] | null | undefined,
): string {
	if (!blocks || !Array.isArray(blocks)) return "";

	return blocks
		.filter(isTextBlock)
		.map((block) =>
			block.children
				.filter(
					(child) => child._type === "span" && typeof child.text === "string",
				)
				.map((span) => span.text ?? "")
				.join(""),
		)
		.join(" ");
}

/**
 * Calculate reading time in minutes from a precomputed GROQ word count
 */
export function getReadingTimeFromWordCount(
	wordCount: number | null | undefined,
): number {
	if (!wordCount || wordCount <= 0) return 1;
	return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}

/**
 * Calculate reading time in minutes from Portable Text content
 */
export function getReadingTime(
	content: PortableTextBlockLike[] | null | undefined,
): number {
	const text = extractText(content);
	const cjkCharacterCount = countCjkCharacters(text);
	const wordCount = countWords(text.replace(CJK_CHARACTER_REGEX, " "));
	const minutes = Math.ceil(
		wordCount / WORDS_PER_MINUTE +
			cjkCharacterCount / CJK_CHARACTERS_PER_MINUTE,
	);
	return Math.max(1, minutes);
}

/**
 * Format reading time for display (Indonesian)
 */
export function formatReadingTime(
	minutes: number,
	options?: { short?: boolean },
): string {
	if (options?.short) {
		return `${minutes} mnt`;
	}
	return `${minutes} mnt baca`;
}

/**
 * Convenience helper to compute and format reading time directly from Portable Text content
 */
export function getArticleReadingTime(
	content: PortableTextBlockLike[] | null | undefined,
	options?: { short?: boolean },
): string {
	return formatReadingTime(getReadingTime(content), options);
}
