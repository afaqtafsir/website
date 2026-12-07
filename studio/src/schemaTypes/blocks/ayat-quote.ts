import { BookIcon } from "@sanity/icons/Book";
import { defineField, defineType } from "sanity";

export const ayatQuote = defineType({
	name: "ayatQuote",
	title: "Kutipan Ayat",
	type: "object",
	icon: BookIcon,
	fields: [
		defineField({
			name: "arabic",
			title: "Teks Arab",
			type: "text",
			rows: 3,
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "translation",
			title: "Terjemahan",
			type: "text",
			rows: 3,
		}),
		defineField({
			name: "reference",
			title: "Rujukan Surah & Ayat",
			description: "Contoh: QS. Ar-Rum [30]: 41",
			type: "string",
			validation: (rule) => rule.required(),
		}),
	],
	preview: {
		select: {
			reference: "reference",
			arabic: "arabic",
		},
		prepare({ reference, arabic }) {
			return {
				title: reference || "Kutipan Ayat",
				subtitle: arabic,
			};
		},
	},
});
