import { FolderIcon } from "@sanity/icons/Folder";
import { defineField, defineType } from "sanity";

export const category = defineType({
	name: "category",
	title: "Kategori",
	type: "document",
	icon: FolderIcon,
	fields: [
		defineField({
			name: "title",
			title: "Nama Kategori",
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
			name: "description",
			title: "Deskripsi",
			type: "text",
			rows: 2,
		}),
		defineField({
			name: "legacyId",
			type: "string",
			readOnly: true,
			hidden: true,
		}),
	],
});
