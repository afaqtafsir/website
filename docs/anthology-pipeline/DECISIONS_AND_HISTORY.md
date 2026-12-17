# Anthology Pipeline — Decisions & Build History

Context log of what was built for the _Ayat-Ayat Untuk Bumi_ (**Mufassir Summit 2026**) publishing pipeline, why each architectural choice was made, and the chronological milestone trail.

---

## 1. Key Architectural Decisions & Rationale

### Intermediate Markdown instead of direct PDF → Sanity

- **Decision:** Extract each chapter into a human-readable Markdown + YAML frontmatter file (`references/chapters/md/<id>-<slug>.md`) validated by `remark-parse` + `remark-gfm` before converting to Sanity Portable Text.
- **Why:** The anthology PDF contains real editorial and typesetting defects (reversed Arabic glyphs, stray footnote superscripts, Zotero CSL-JSON/abstract dumps in footnotes, broken DOIs, split tables, italic bleed after verse translations). An intermediate Markdown layer lets humans and scripts inspect, clean, diff, and re-import idempotently without hand-editing raw Portable Text JSON.

### Poppler first pass with rendered page review

The initial workflow used rendered PNGs for transcription and plain text for spelling checks. Keep the renders as the source of truth and start with Poppler's `pdftotext -layout` for Indonesian prose. Use PDF Inspector's `pdf2md` as a second view for emphasis and superscripts.

On 2026-12-10, the comparison used chapter `02` book pp. 12, 13, and 21 (split PDF pp. 3, 4, and 12). The rendered pages and the reviewed Markdown provided the reference. Chapter `05` book p. 42 (split PDF p. 3) provided a separate check for verse italics and footnotes carried across pages.

| Tool and mode                                                                                                                                       | Findings                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Poppler](https://poppler.freedesktop.org/) 26.01.0, [`pdftotext -layout`](https://github.com/tsdgeos/poppler_mirror/blob/master/utils/pdftotext.1) | Matched the prose on all three sample pages after normalizing whitespace and line-wrap hyphens. Kept the conclusion heading, paragraph indents, and both the footnote marker and definition on p. 12.                                                                                                                                                                   |
| [PDF Oxide](https://github.com/yfedoseev/pdf_oxide/releases/tag/v0.3.78) 0.3.78                                                                     | Plain text reordered lines on pp. 13 and 21 and merged `sosial-budaya` into `sosialbudaya`. The earlier dropped-line report on p. 13 did not reproduce. Markdown and structured extraction matched normalized prose on pp. 13 and 21, but flattened paragraph boundaries and joined the conclusion heading to body text. Keep using `pdf-oxide render` for page review. |
| [PDF Inspector](https://github.com/firecrawl/pdf-inspector) 1.27.2, `pdf2md --raw --pages`                                                          | Matched 735 whitespace-delimited prose tokens across the three pages after normalizing the formatting and fixing two line-wrap splits. Retained superscript markers and italic verse translation. Flattened body paragraphs, folded the conclusion heading into its first sentence, and joined footnote definitions on chapter `05` p. 42.                              |

The test covers those sample pages. Full-chapter time savings remain unmeasured. Rendered-page review still catches content that an extractor or the Markdown validator can miss.

### Authoritative Quran.com API v4 (`uthmani`) with Zod validation

- **Decision:** Never hand-transcribe Quranic Arabic or copy it from PDF text layers. All ` ```ayat ` blocks start with `"arabic": "PLACEHOLDER"` and are populated/verified via `scripts/lib/quran-com.ts` + `scripts/import-anthology/sync-ayat.ts` against Quran.com API v4, cached in `references/chapters/.quran-cache.json`.
- **Why:** Prevents silent Arabic transcription errors and catches broken/reversed PDF verses (e.g., book p. 24 printed QS. Ar-Rum 41 backwards). Later refined (`0d7f647`) to strip mushaf Rub El Hizb markers (`۞`) on standalone quote boxes and verify `partial: true` fragments as verbatim substrings of Quran.com Uthmani.

### Per-article footnote recalculation (`1..N`)

- **Decision:** Renumber every chapter's footnotes sequentially from `1` (`[^1]..[^N]`) while preserving the book's original range in `sourceFootnotes`.
- **Why:** Anthology articles are published independently and out of book order (first-come, first-served queue). Sanity stores footnotes as inline `footnote` annotations with no hardcoded numbers, and the frontend (`SanityPortableText.astro` + `FootnoteMark.astro`) renders numbered `[1]`, `[2]` markers with sticky-navbar `scroll-margin-top`.

### Native Sanity v6 Portable Text tables

- **Decision:** Enable Sanity v6's built-in table plugin (`studio/src/schemaTypes/blocks/table.ts`), render it in `src/components/sanity/TableBlock.astro`, and map GFM pipe tables in `markdown-to-pt.ts` with `headerRows: 1`.
- **Why:** Ch. `12` (_Ekoteologi Kampus_, book pp. 135–136) contains the anthology's only table (**Tabel 1**, split across two pages), requiring first-class structured table support rather than raw text fallbacks.

### Tokenless Sanity CLI session + native `_sanityAsset` image uploads

- **Decision:** Revoked static `SANITY_API_WRITE_TOKEN` for local work; `import.ts` writes a temporary `.ndjson` file in `os.tmpdir()` and invokes `sanity datasets import -d <dataset> --replace <tempFile>` using the existing `sanity login` session (`SANITY_API_WRITE_TOKEN` remains supported for headless CI).
- **Why:** Eliminates long-lived local write tokens, avoids a Sanity CLI stdin (`-`) bug that silently imported `0` documents (`44f0a22`), and unlocks Sanity's native `_sanityAsset: "image@file://..."` upload with `pathToFileURL` percent-encoding and SHA-1 deduplication (`4251e2f`). Author avatar updates fetch and spread full published `author` docs so `--replace` never drops `name`, `affiliation`, or `bio`, and skip already-uploaded avatars unless `--overwrite-avatars` is passed.

### Compact core-topic slugs & Canva poster excerpts

- **Decision:** Use the exact editorial summaries on the matching Canva artwork (`references/post-posters-and-thumbnails.pdf`) for `excerpt`, and shorten URL `slug`s to 4–6 core-topic words (dropping Indonesian connectors like `dan`, `di`, `sebagai`, `terhadap`) to match the first two published articles (`kerusakan-alam-persoalan-moral-peradaban`, `manajemen-energi-teknologi-era-modern`).

---

## 2. Editorial & Operational Milestones Completed

1. **Source PDF & manifest setup:** Replaced the initial watermarked PDF with a clean 306-page master PDF (`PDF page = Book page + 18`), mapped all 24 chapters in `references/chapters/manifest.json`, and sliced all 24 per-chapter PDFs via `qpdf`.
2. **Day 1 published (`production`):** Ch. `03` (Ahsanurrijal Mafaza) and Ch. `11` (Moh. Amir Faizal Firdaus) extracted, Quran.com-synced, imported, reviewed, and published live.
3. **Frontend & Studio polish:**
   - Fixed `AyatQuoteBlock.astro` padding (`var(--spacing-7)` was undefined), mounted `<Font cssVariable="--font-arabic" />` in `Base.astro`, and removed cyclic `--font-arabic` CSS in `theme.css`.
   - Upgraded inline footnote markers from `[*]` to sequential `[1]`, `[2]`, ... with sticky-navbar `scroll-margin-top`.
   - Added **Artikel per Edisi** and **Penulis per Edisi** filtered views to Sanity Studio's sidebar (`studio/src/structure.ts`).
4. **Batch 2 extraction & cleanup (10 chapters):** Visually transcribed, Quran.com-synced, mechanically cleaned (partial ayahs, Zotero dumps, broken DOIs, reversed Arabic, Fatwa MUI typo), compacted slugs, applied Canva poster excerpts, extracted 14 `1920×1080` WebP thumbnails from `references/post-posters-and-thumbnails.pdf`, and linked thumbnails + author avatars for Ch. `02, 10, 13, 14, 15, 16, 18, 19, 21, 22`.
5. **Drafts uploaded (`staging` + `production`):**
   - Day 2 pair: Ch. `13` (Feliza Melodia Nur Kusumah) & Ch. `19` (Khoirotul A'yun) with thumbnails and author avatars.
   - Day 3 pair: Ch. `22` (Imam Tabroni) & Ch. `18` (Syifa Aulia) with thumbnails and author avatars.
6. **Author bios & dispute resolution:**
   - Patched and published **20 missing author bios** from `references/form-response.csv` in both `production` and `staging` (`22/25` total now populated; only the 3 unsubmitted contributors remain empty).
   - Resolved the two form chapter-claim disputes in `manifest.json`: Siti Al-Ayna Mardhiyah → Ch. `23` (leaving Arifa Nuril Kaunaini → Ch. `20`), and Imtiyaz Zahirah → Ch. `06` (leaving Lathifah Khairunnisa → Ch. `05`).

---

## 3. Commit Trail (`main`)

| Commit    | Summary                                                                                 |
| --------- | --------------------------------------------------------------------------------------- |
| `aa11b6a` | `chore(git): ignore local references directory`                                         |
| `d6a4b87` | `feat(scripts): add anthology Markdown validator and Sanity importer`                   |
| `6ce9675` | `feat(scripts): add Zod-validated Quran.com Uthmani verse sync`                         |
| `bc06801` | `feat(content): add native Sanity v6 Portable Text table support`                       |
| `68e84ba` | `feat(scripts): support GFM Markdown tables in anthology importer`                      |
| `9e81d53` | `feat(scripts): upload anthology drafts via Sanity CLI session`                         |
| `44f0a22` | `fix(scripts): write temp NDJSON file for Sanity CLI import instead of stdin`           |
| `e8191bb` | `feat(studio): add Artikel per Edisi filtered view to Studio sidebar`                   |
| `f74fa32` | `uiux(ayat): fix verse box padding, Amiri font loading, and styling`                    |
| `f89fd85` | `uiux(footnotes): render numbered inline footnote markers [1], [2], ...`                |
| `1ebb590` | `uiux(footnotes): offset footnote anchor scrolling below sticky navbar`                 |
| `0d7f647` | `fix(scripts): strip Rub El Hizb markers and verify partial ayat quotes`                |
| `4251e2f` | `feat(scripts): support featuredImage and authorAvatar uploads in anthology importer`   |
| `3edd640` | `feat(studio): add Penulis per Edisi filtered view to Studio sidebar`                   |
| `4862c45` | `docs(anthology): add pipeline architecture, extraction spec, runbook, and status docs` |
