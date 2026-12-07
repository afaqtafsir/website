import { DocumentIcon } from "@sanity/icons/Document";
import { defineField, defineType } from "sanity";

export const page = defineType({
	name: "page",
	title: "Halaman",
	type: "document",
	icon: DocumentIcon,
	fields: [
		defineField({
			name: "title",
			title: "Judul Halaman",
			type: "string",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "slug",
			type: "slug",
			options: {
				source: "title",
				maxLength: 96,
			},
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "body",
			title: "Isi Halaman",
			type: "portableText",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "legacyId",
			type: "string",
			readOnly: true,
			hidden: true,
		}),
	],
	preview: {
		select: {
			title: "title",
			slug: "slug.current",
		},
		prepare({ title, slug }) {
			return {
				title,
				subtitle: slug ? `/${slug}` : undefined,
			};
		},
	},
});
