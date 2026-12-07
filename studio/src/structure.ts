import { CogIcon } from "@sanity/icons/Cog";
import type { StructureResolver } from "sanity/structure";

const SINGLETON_TYPES = new Set(["siteSettings", "deployTrigger"]);

export const structure: StructureResolver = (S) =>
	S.list()
		.title("Afaq Tafsir")
		.items([
			S.listItem()
				.title("Pengaturan Situs")
				.id("siteSettings")
				.icon(CogIcon)
				.child(
					S.document()
						.schemaType("siteSettings")
						.documentId("siteSettings")
						.title("Pengaturan Situs"),
				),
			S.divider(),
			S.documentTypeListItem("article").title("Artikel"),
			S.documentTypeListItem("edition").title("Edisi Khusus"),
			S.documentTypeListItem("page").title("Halaman"),
			S.documentTypeListItem("author").title("Penulis"),
			S.divider(),
			S.documentTypeListItem("category").title("Kategori"),
			S.documentTypeListItem("tag").title("Tag"),
			...S.documentTypeListItems().filter((item) => {
				const id = item.getId();
				return (
					id != null &&
					!SINGLETON_TYPES.has(id) &&
					!["article", "edition", "page", "author", "category", "tag"].includes(
						id,
					)
				);
			}),
		]);
