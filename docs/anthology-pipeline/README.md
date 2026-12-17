# Anthology Publishing Pipeline

Reusable pipeline for turning a multi-chapter Indonesian anthology PDF (starting with _Ayat-Ayat Untuk Bumi: Membaca Krisis Ekologi Melalui Al-Quran_ for **Mufassir Summit 2026**) into validated intermediate Markdown, authoritative Quran.com Uthmani verse quotes, and idempotent **Sanity CMS** article drafts with cover thumbnails and author profile avatars.

---

## Documentation Index

| Document                                                                             | Scope                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`EXTRACTION_AND_MARKDOWN_SPEC.md`](./EXTRACTION_AND_MARKDOWN_SPEC.md)               | First-pass prose extraction and rendered-page review, YAML frontmatter schema, compact slug & poster excerpt conventions, footnote recalculation, `ayat` blocks, and GFM tables.          |
| [`OPERATIONAL_RUNBOOK.md`](./OPERATIONAL_RUNBOOK.md)                                 | Step-by-step batch publishing workflow, Canva thumbnail extraction, safe author avatar & bio updates, Studio review/deploy, and every pitfall/fix discovered while building the pipeline. |
| [`MUFASSIR_SUMMIT_2026_STATUS.md`](./MUFASSIR_SUMMIT_2026_STATUS.md)                 | Live handoff snapshot of all 24 chapters, queue order, parsed/uploaded/published states, remaining chapters, and known editorial exceptions.                                              |
| [`DECISIONS_AND_HISTORY.md`](./DECISIONS_AND_HISTORY.md)                             | Context log of what was built so far, architectural decision rationales, operational milestones, and commit history.                                                                      |
| [`../editorial-and-publishing-workflow.md`](../editorial-and-publishing-workflow.md) | General Sanity Studio publishing, Special Editions (`Edisi Khusus`), `/penulis` directory rules, and Cloudflare Deploy Trigger rebuilds.                                                  |

---

## End-to-End Flow

```text
Master PDF (references/ayat-ayat-untuk-bumi.pdf)
  │
  ├─► split-pdf.ts (qpdf) ─────────► Per-chapter PDFs (references/chapters/pdf/)
  │                                        │
  │                                        └─► pdftotext -layout + pdf-oxide render
  │                                                  │
  │                                         Review prose against PNGs
  │                                                  │
  │                                                  ▼
  │                                  Intermediate Markdown (references/chapters/md/)
  │                                    + Canva thumbnails (references/chapters/thumbnails/)
  │                                    + Author avatars   (references/profile-pictures/)
  │                                                  │
  ├─► sync-ayat.ts (Quran.com API v4 + Zod) ◄────────┤
  │                                                  ▼
  ├─► validate.ts (remark/GFM AST + disk checks) ────┤
  │                                                  ▼
  └─► import.ts (Sanity CLI session / NDJSON) ──► Sanity drafts.article-aab-ch-<id>
                                                  + missing published author avatars
                                                  │
                                                  ▼
                                   Sanity Studio Review → Publish → Deploy Trigger
```

---

## Repository & Local Workspace Layout

### Tracked in Git

| Path                                         | Responsibility                                                                                                                                                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/lib/quran-com.ts`                   | Zod-validated Quran.com API v4 (`uthmani`) verse fetcher, Arabic-Indic multi-ayah formatter (`﴿١١﴾`), mushaf ornament (`۞`) stripper, and local JSON cache reader/writer.                                                          |
| `scripts/import-anthology/manifest.ts`       | Manifest schema types, loader, and `--chapters` filter parser.                                                                                                                                                                     |
| `scripts/import-anthology/split-pdf.ts`      | Lossless PDF splitter using `qpdf` based on `pdfPages` in `manifest.json`.                                                                                                                                                         |
| `scripts/import-anthology/markdown-to-pt.ts` | `remark-parse` + `remark-gfm` + `remark-frontmatter` AST validator and Sanity Portable Text converter (headings, lists, blockquotes, inline marks, sequential footnotes, `ayatQuote` blocks, and Sanity v6 native `table` blocks). |
| `scripts/import-anthology/sync-ayat.ts`      | Populates or verifies (`--check`) every ` ```ayat ` block against Quran.com Uthmani, including `partial: true` verbatim substring verification.                                                                                    |
| `scripts/import-anthology/validate.ts`       | Validates frontmatter, AST structure, sequential `1..N` footnotes, `ayat` blocks, PDF artifact leaks, and on-disk existence of `featuredImage` / `authorAvatar`.                                                                   |
| `scripts/import-anthology/import.ts`         | Resolves Sanity `author`, `edition`, `category`, and `tag` slugs; builds article drafts (`drafts.article-aab-ch-<id>`) and safe full-document author avatar updates; uploads via `sanity datasets import` or `@sanity/client`.     |
| `studio/src/structure.ts`                    | Sanity Studio sidebar with **Artikel per Edisi** and **Penulis per Edisi** filtered views.                                                                                                                                         |
| `studio/src/schemaTypes/blocks/table.ts`     | Native Sanity v6 Portable Text `table` block schema (rendered by `src/components/sanity/TableBlock.astro`).                                                                                                                        |
| `src/components/sanity/AyatQuoteBlock.astro` | Verse box UI (Amiri font via Astro `<Font cssVariable="--font-arabic" />`, responsive padding, divider, smart-quote handling).                                                                                                     |
| `src/components/sanity/FootnoteMark.astro`   | Numbered inline footnote markers (`[1]`, `[2]`, ...) with sticky-navbar `scroll-margin-top` offset in `src/styles/theme.css`.                                                                                                      |

### Gitignored Working Files (`references/`)

| Path                                         | Contents                                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `references/ayat-ayat-untuk-bumi.pdf`        | Clean, watermark-free 306-page master anthology PDF (`PDF page = Book page + 18`).                      |
| `references/form-response.csv`               | Contributor submission form responses (first-come, first-served queue, affiliations, bios).             |
| `references/post-posters-and-thumbnails.pdf` | Canva export with 4:5 Instagram posters and 16:9 website thumbnails. Page numbers vary between exports. |
| `references/profile-pictures/`               | Author profile photos (`.webp`).                                                                        |
| `references/chapters/manifest.json`          | 24-chapter metadata (`id`, `part`, `title`, `slug`, `authorSlug`, `bookPages`, `pdfPages`).             |
| `references/chapters/pdf/`                   | Per-chapter PDFs sliced by `split-pdf.ts`.                                                              |
| `references/chapters/md/`                    | Per-chapter intermediate Markdown files (`<id>-<manifest-slug>.md`).                                    |
| `references/chapters/thumbnails/`            | Extracted `1920×1080` WebP cover thumbnails (`<id>-<manifest-slug>.webp`).                              |
| `references/chapters/.quran-cache.json`      | Zod-validated local cache of raw Quran.com API v4 Uthmani verse responses.                              |

---

## CLI Command Reference

```bash
# 1. Split master PDF into per-chapter PDFs (all or subset)
bun scripts/import-anthology/split-pdf.ts
bun scripts/import-anthology/split-pdf.ts --chapters 05,23

# 2. Sync authoritative Quran.com Uthmani Arabic (and verify with --check)
bun scripts/import-anthology/sync-ayat.ts --chapters 05,23
bun scripts/import-anthology/sync-ayat.ts --chapters 05,23 --check
bun scripts/import-anthology/sync-ayat.ts --chapters 05,23 --refresh  # bypass local cache

# 3. Validate Markdown, footnotes, ayat blocks, and local image paths
bun scripts/import-anthology/validate.ts --chapters 05,23

# 4. Dry-run import against staging or production (verifies Sanity slugs & image status)
bun scripts/import-anthology/import.ts --chapters 05,23 --dataset production --dry-run

# 5. Inspect raw NDJSON payload without writing
bun scripts/import-anthology/import.ts --chapters 05 --dataset production --ndjson | jq 'del(.body)'

# 6. Import idempotent drafts (+ thumbnails + missing author avatars)
bun scripts/import-anthology/import.ts --chapters 05,23 --dataset staging
bun scripts/import-anthology/import.ts --chapters 05,23 --dataset production

# Optional flags on import.ts:
#   --overwrite-avatars   Replace existing Sanity author avatars instead of skipping them
#   --publish             Write directly to published article ID instead of drafts.<id>
```

---

## Authentication Model

- **Default (local CLI, no static token):** `import.ts` serializes the validated documents into a temporary `.ndjson` file in `os.tmpdir()` and invokes `bunx --cwd studio sanity datasets import -d <dataset> --replace <tempFile>`, reusing your existing `sanity login` session (`bunx --cwd studio sanity login`).
- **CI / headless fallback:** If `SANITY_API_WRITE_TOKEN` (or `SANITY_AUTH_TOKEN`) is set, `import.ts` uploads local images via `client.assets.upload()` and writes documents via `client.createOrReplace()`.
- **Asset upload mechanism:** In CLI session mode, local images use Sanity's native `_sanityAsset: "image@file://..."` encoded with Node's `pathToFileURL(absPath).href`. `@sanity/import` reads each file via `fileURLToPath`, hashes its bytes for automatic deduplication, uploads it to the target dataset, and replaces `_sanityAsset` with a proper `asset` reference.
