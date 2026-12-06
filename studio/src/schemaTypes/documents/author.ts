import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";

export const author = defineType({
	name: "author",
	title: "Penulis",
	type: "document",
	icon: UserIcon,
	fields: [
		defineField({
			name: "name",
			title: "Nama Lengkap",
			type: "string",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "slug",
			type: "slug",
			options: {
				source: "name",
				maxLength: 96,
			},
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "affiliation",
			title: "Afiliasi / Institusi",
			type: "string",
		}),
		defineField({
			name: "bio",
			title: "Biografi Singkat",
			type: "text",
			rows: 3,
		}),
		defineField({
			name: "avatar",
			title: "Foto Profil",
			type: "image",
			options: { hotspot: true },
			fields: [
				defineField({
					name: "alt",
					title: "Alternative Text",
					type: "string",
				}),
			],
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
			title: "name",
			subtitle: "affiliation",
			media: "avatar",
		},
	},
});
