import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";

export const siteSettings = defineType({
	name: "siteSettings",
	title: "Pengaturan Situs",
	type: "document",
	icon: CogIcon,
	fields: [
		defineField({
			name: "siteTitle",
			title: "Nama Situs",
			type: "string",
			initialValue: "Afaq Tafsir",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "siteTagline",
			title: "Tagline",
			type: "string",
			initialValue: "Membaca Al-Qur'an, Melihat Lebih Luas",
		}),
		defineField({
			name: "siteSubtagline",
			title: "Subtagline",
			type: "string",
			initialValue: "Jurnal & Pemikiran Qur'ani",
		}),
		defineField({
			name: "primaryNav",
			title: "Navigasi Utama",
			type: "array",
			of: [
				defineArrayMember({
					type: "object",
					name: "navItem",
					fields: [
						defineField({
							name: "label",
							type: "string",
							validation: (rule) => rule.required(),
						}),
						defineField({
							name: "url",
							title: "URL",
							type: "string",
							validation: (rule) => rule.required(),
						}),
						defineField({
							name: "openInNewTab",
							title: "Buka di tab baru",
							type: "boolean",
							initialValue: false,
						}),
					],
					preview: {
						select: {
							title: "label",
							subtitle: "url",
						},
					},
				}),
			],
		}),
	],
	preview: {
		prepare() {
			return {
				title: "Pengaturan Situs",
			};
		},
	},
});
