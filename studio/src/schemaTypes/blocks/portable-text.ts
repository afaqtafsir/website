import { ImageIcon } from "@sanity/icons/Image";
import { defineArrayMember, defineField, defineType } from "sanity";

export const portableText = defineType({
	name: "portableText",
	title: "Isi Artikel",
	type: "array",
	of: [
		defineArrayMember({
			type: "block",
			styles: [
				{ title: "Normal", value: "normal" },
				{ title: "Heading 2", value: "h2" },
				{ title: "Heading 3", value: "h3" },
				{ title: "Heading 4", value: "h4" },
				{ title: "Kutipan (Blockquote)", value: "blockquote" },
			],
			lists: [
				{ title: "Bullet", value: "bullet" },
				{ title: "Numbered", value: "number" },
			],
			marks: {
				decorators: [
					{ title: "Bold", value: "strong" },
					{ title: "Italic", value: "em" },
					{ title: "Underline", value: "underline" },
					{ title: "Superscript", value: "superscript" },
					{ title: "Code", value: "code" },
				],
				annotations: [
					{
						name: "link",
						title: "Tautan",
						type: "object",
						fields: [
							defineField({
								name: "href",
								title: "URL",
								type: "url",
								validation: (rule) =>
									rule
										.uri({
											scheme: ["http", "https", "mailto"],
										})
										.required(),
							}),
							defineField({
								name: "openInNewTab",
								title: "Buka di tab baru",
								type: "boolean",
								initialValue: true,
							}),
						],
					},
					{
						name: "footnote",
						title: "Catatan Kaki",
						type: "object",
						fields: [
							defineField({
								name: "text",
								title: "Isi Catatan Kaki",
								type: "text",
								rows: 3,
								validation: (rule) => rule.required(),
							}),
						],
					},
				],
			},
		}),
		defineArrayMember({
			type: "ayatQuote",
		}),
		defineArrayMember({
			type: "table",
		}),
		defineArrayMember({
			type: "image",
			icon: ImageIcon,
			options: { hotspot: true },
			fields: [
				defineField({
					name: "alt",
					title: "Alternative Text",
					type: "string",
					validation: (rule) =>
						rule
							.required()
							.warning("Alt text penting untuk aksesibilitas dan SEO"),
				}),
				defineField({
					name: "caption",
					title: "Keterangan Gambar",
					type: "string",
				}),
			],
		}),
	],
});
