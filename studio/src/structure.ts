import { CogIcon } from "@sanity/icons/Cog";
import { FilterIcon } from "@sanity/icons/Filter";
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
			S.listItem()
				.title("Artikel per Edisi")
				.id("articlesByEdition")
				.icon(FilterIcon)
				.child(
					S.documentTypeList("edition")
						.title("Pilih Edisi Khusus")
						.child((editionId) =>
							S.documentList()
								.title("Artikel Edisi")
								.schemaType("article")
								.filter('_type == "article" && edition._ref == $editionId')
								.params({ editionId })
								.defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
						),
				),
			S.documentTypeListItem("page").title("Halaman"),
			S.documentTypeListItem("author").title("Penulis"),
			S.listItem()
				.title("Penulis per Edisi")
				.id("authorsByEdition")
				.icon(FilterIcon)
				.child(
					S.documentTypeList("edition")
						.title("Pilih Edisi Khusus")
						.child((editionId) =>
							S.documentList()
								.title("Penulis Edisi")
								.schemaType("author")
								.filter(
									'_type == "author" && (_id in *[_type == "edition" && _id == $editionId][0].contributors[]._ref || count(*[_type == "article" && edition._ref == $editionId && references(^._id)]) > 0)',
								)
								.params({ editionId })
								.defaultOrdering([{ field: "name", direction: "asc" }]),
						),
				),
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
