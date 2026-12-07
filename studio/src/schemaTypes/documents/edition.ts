import { BookIcon } from "@sanity/icons/Book";
import { defineArrayMember, defineField, defineType } from "sanity";

export const edition = defineType({
	name: "edition",
	title: "Edisi Khusus",
	type: "document",
	icon: BookIcon,
	groups: [
		{ name: "overview", title: "Ringkasan", default: true },
		{ name: "collaboration", title: "Kolaborasi & Mitra" },
		{ name: "schedule", title: "Jadwal & Tim" },
	],
	fields: [
		defineField({
			name: "title",
			title: "Judul Edisi",
			type: "string",
			group: "overview",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "slug",
			type: "slug",
			group: "overview",
			options: {
				source: "title",
				maxLength: 96,
			},
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "badge",
			title: "Label / Badge",
			type: "string",
			group: "overview",
			initialValue: "Edisi Khusus • Kolaborasi Resmi",
		}),
		defineField({
			name: "themeQuote",
			title: "Tema / Kutipan Utama",
			type: "string",
			group: "overview",
		}),
		defineField({
			name: "anthologyTitle",
			title: "Judul Antologi",
			type: "string",
			group: "overview",
		}),
		defineField({
			name: "description",
			title: "Deskripsi Singkat",
			type: "text",
			rows: 3,
			group: "overview",
		}),
		defineField({
			name: "colophon",
			title: "Kolofon / Catatan Kolaborasi",
			type: "text",
			rows: 3,
			group: "overview",
		}),
		defineField({
			name: "isFeaturedOnHome",
			title: "Tampilkan Spotlight di Beranda",
			description:
				"Aktifkan untuk menampilkan kartu spotlight edisi khusus ini di bagian atas beranda.",
			type: "boolean",
			group: "overview",
			initialValue: false,
		}),
		defineField({
			name: "collaborationLabel",
			title: "Label Kolaborasi",
			description: "Contoh: Afaq Tafsir × HMPS IAT UIN Jakarta",
			type: "string",
			group: "collaboration",
		}),
		defineField({
			name: "partnerName",
			title: "Nama Lengkap Mitra",
			type: "string",
			group: "collaboration",
		}),
		defineField({
			name: "partnerShortName",
			title: "Nama Singkat Mitra",
			type: "string",
			group: "collaboration",
		}),
		defineField({
			name: "partnerInstagramHandle",
			title: "Instagram Mitra (Handle)",
			description: "Contoh: @hmpsiatuinjkt",
			type: "string",
			group: "collaboration",
		}),
		defineField({
			name: "partnerInstagramUrl",
			title: "URL Instagram Mitra",
			type: "url",
			group: "collaboration",
		}),
		defineField({
			name: "partnerLogos",
			title: "Logo Mitra / Acara",
			type: "array",
			group: "collaboration",
			of: [
				defineArrayMember({
					type: "image",
					fields: [
						defineField({
							name: "alt",
							title: "Alternative Text",
							type: "string",
						}),
					],
				}),
			],
		}),
		defineField({
			name: "scheduleLabel",
			title: "Jadwal Publikasi",
			description: "Contoh: 7–19 Desember 2026",
			type: "string",
			group: "schedule",
		}),
		defineField({
			name: "cadenceLabel",
			title: "Frekuensi Rilis",
			description: "Contoh: 2 Tulisan per Hari",
			type: "string",
			group: "schedule",
		}),
		defineField({
			name: "plannedTotalArticles",
			title: "Target Total Tulisan",
			type: "number",
			group: "schedule",
			validation: (rule) => rule.integer().min(0),
		}),
		defineField({
			name: "campusCount",
			title: "Jumlah Perguruan Tinggi",
			type: "number",
			group: "schedule",
			validation: (rule) => rule.integer().min(0),
		}),
		defineField({
			name: "editors",
			title: "Tim Editor",
			type: "array",
			group: "schedule",
			of: [defineArrayMember({ type: "string" })],
		}),
		defineField({
			name: "contributors",
			title: "Daftar Penulis Kontributor",
			type: "array",
			group: "schedule",
			of: [
				defineArrayMember({
					type: "reference",
					to: [{ type: "author" }],
				}),
			],
		}),
	],
	preview: {
		select: {
			title: "title",
			subtitle: "scheduleLabel",
			media: "partnerLogos.0",
		},
	},
});
