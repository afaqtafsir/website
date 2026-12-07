import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineArrayMember, defineField, defineType } from "sanity";

export const article = defineType({
	name: "article",
	title: "Artikel",
	type: "document",
	icon: DocumentTextIcon,
	groups: [
		{ name: "content", title: "Konten", default: true },
		{ name: "metadata", title: "Metadata & Taksonomi" },
		{ name: "placement", title: "Penempatan Beranda" },
	],
	fields: [
		defineField({
			name: "title",
			title: "Judul Artikel",
			type: "string",
			group: "content",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "slug",
			type: "slug",
			group: "content",
			options: {
				source: "title",
				maxLength: 96,
			},
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "subheadline",
			title: "Subjudul",
			type: "string",
			group: "content",
		}),
		defineField({
			name: "excerpt",
			title: "Ringkasan / Excerpt",
			type: "text",
			rows: 3,
			group: "content",
			validation: (rule) =>
				rule
					.required()
					.max(300)
					.warning(
						"Usahakan di bawah 300 karakter untuk tampilan kartu dan SEO",
					),
		}),
		defineField({
			name: "featuredImage",
			title: "Gambar Sampul",
			type: "image",
			group: "content",
			options: { hotspot: true },
			fields: [
				defineField({
					name: "alt",
					title: "Alternative Text",
					type: "string",
					validation: (rule) =>
						rule.required().warning("Alt text penting untuk SEO"),
				}),
				defineField({
					name: "caption",
					title: "Kredit / Keterangan",
					type: "string",
				}),
			],
		}),
		defineField({
			name: "body",
			title: "Isi Artikel & Kajian",
			type: "portableText",
			group: "content",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "publishedAt",
			title: "Tanggal Terbit",
			type: "datetime",
			group: "metadata",
			initialValue: () => new Date().toISOString(),
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "authors",
			title: "Penulis",
			type: "array",
			group: "metadata",
			of: [
				defineArrayMember({
					type: "reference",
					to: [{ type: "author" }],
				}),
			],
			validation: (rule) =>
				rule.min(1).warning("Tambahkan minimal satu penulis"),
		}),
		defineField({
			name: "categories",
			title: "Kategori",
			type: "array",
			group: "metadata",
			of: [
				defineArrayMember({
					type: "reference",
					to: [{ type: "category" }],
				}),
			],
		}),
		defineField({
			name: "tags",
			type: "array",
			group: "metadata",
			of: [
				defineArrayMember({
					type: "reference",
					to: [{ type: "tag" }],
				}),
			],
		}),
		defineField({
			name: "edition",
			title: "Edisi Khusus",
			description: "Opsional: tautkan artikel ini ke sebuah Edisi Khusus.",
			type: "reference",
			to: [{ type: "edition" }],
			group: "metadata",
		}),
		defineField({
			name: "heroSlot",
			title: "Slot Hero Bento",
			description:
				"Pilih apakah artikel ini tampil di area Hero Bento beranda.",
			type: "string",
			group: "placement",
			initialValue: "none",
			options: {
				list: [
					{ title: "Tidak di Hero", value: "none" },
					{ title: "Lead Hero Bento (Utama)", value: "lead" },
					{ title: "Secondary Hero Bento (Samping)", value: "secondary" },
				],
				layout: "radio",
			},
		}),
		defineField({
			name: "isFeatured",
			title: "Artikel Pilihan (Fokus Tematik)",
			description:
				"Tampilkan di bagian Fokus Tematik di beranda (independen dari slot Hero).",
			type: "boolean",
			group: "placement",
			initialValue: false,
		}),
		defineField({
			name: "legacyId",
			type: "string",
			readOnly: true,
			hidden: true,
		}),
	],
	orderings: [
		{
			title: "Terbaru Terbit",
			name: "publishedAtDesc",
			by: [{ field: "publishedAt", direction: "desc" }],
		},
	],
	preview: {
		select: {
			title: "title",
			authorName: "authors.0.name",
			publishedAt: "publishedAt",
			media: "featuredImage",
		},
		prepare({ title, authorName, publishedAt, media }) {
			const date = publishedAt
				? new Date(publishedAt).toLocaleDateString("id-ID", {
						day: "numeric",
						month: "short",
						year: "numeric",
					})
				: "Belum dijadwalkan";
			return {
				title,
				subtitle: authorName ? `${authorName} • ${date}` : date,
				media,
			};
		},
	},
});
