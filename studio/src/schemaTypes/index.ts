import { ayatQuote } from "./blocks/ayat-quote";
import { portableText } from "./blocks/portable-text";
import { table } from "./blocks/table";
import { article } from "./documents/article";
import { author } from "./documents/author";
import { category } from "./documents/category";
import { deployTrigger } from "./documents/deploy-trigger";
import { edition } from "./documents/edition";
import { page } from "./documents/page";
import { siteSettings } from "./documents/site-settings";
import { tag } from "./documents/tag";

export const schemaTypes = [
	article,
	edition,
	page,
	author,
	category,
	tag,
	siteSettings,
	deployTrigger,
	portableText,
	ayatQuote,
	table,
];
