import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";

export const tag = defineType({
	name: "tag",
	title: "Tag",
	type: "document",
	icon: TagIcon,
	fields: [
		defineField({
			name: "title",
			title: "Nama Tag",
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
			name: "legacyId",
			type: "string",
			readOnly: true,
			hidden: true,
		}),
	],
});
