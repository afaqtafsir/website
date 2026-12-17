# Visual Extraction & Markdown Authoring Specification

Rules and conventions for converting a split chapter PDF (`references/chapters/pdf/<id>-<slug>.pdf`) into an intermediate Markdown file (`references/chapters/md/<id>-<slug>.md`) that passes `sync-ayat.ts --check`, `validate.ts`, and `import.ts` cleanly.

---

## 1. First-Pass Extraction and Page Review

The rendered pages are the source of truth for transcription. Poppler's `pdftotext -layout` gives a first pass for Indonesian prose from these text-based PDFs. If an editable source is available, check it for intact paragraphs and footnotes before extracting from the PDF.

1. Render the chapter with `pdf-oxide render --dpi 140` into a scratch directory. Verify that the PNG count matches `pdfPages[1] - pdfPages[0] + 1` in `manifest.json`. Render a missing page individually with `pdftoppm`. See the [runbook commands](./OPERATIONAL_RUNBOOK.md#2-batch-extraction--publishing-workflow).
2. Start from `pdftotext -layout` output and compare the draft against **every** rendered page in order. Restore paragraph breaks, headings, and emphasis from the page. Rejoin words broken at line wraps and preserve real hyphens. Check for missing or reordered lines and transcribe any mismatched passages from the render.
3. Use `pdf2md` from PDF Inspector as an optional second view for italics and superscript footnote anchors. Check both against the rendered page. Its Markdown can flatten paragraphs, merge headings into prose, and join footnote definitions.
4. Match each original footnote marker and definition to the printed page before renumbering. A draft can pass structural validation when both the marker and its definition are missing. Reconcile against `sourceFootnotes` when the printed range is continuous. Verify verse references and quote boundaries on the page, then use Quran.com for the Arabic as described in section 5.

The [extractor comparison](./DECISIONS_AND_HISTORY.md#poppler-first-pass-with-rendered-page-review) records results and limits for this anthology.

---

## 2. YAML Frontmatter Schema

Every chapter Markdown file lives at `references/chapters/md/<id>-<manifest-slug>.md` and begins with:

```yaml
---
chapter: "13"
title: "Menanam Kesadaran di Ruang Digital: Tafsir Ekologis atas Media Islam, Dakwah, dan Literasi Ekologis di Era Digital"
slug: "tafsir-ekologis-media-dakwah-digital"
excerpt: "Mengkaji peran dakwah digital dan media Islam..."
authorSlug: "feliza-melodia-nur-kusumah"
editionSlug: "mufassir-summit-2026"
categories:
  - "tafsir-tematik"
  - "etika-kontemporer"
tags: []
bookPages: "140-148"
sourceFootnotes: "none"
featuredImage: "references/chapters/thumbnails/13-menanam-kesadaran-di-ruang-digital-tafsir-ekologis-media-islam.webp"
authorAvatar: "references/profile-pictures/IMG_8907 - Feliza Melodia Nur Kusumah.webp"
---
```

### Field rules

| Field              | Required | Rules                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chapter`          | Yes      | Two-digit string (`"01"`..`"24"`), must match `manifest.json` `id`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `title`            | Yes      | Exact chapter title (used as article `title` and default `featuredImage.alt`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `slug`             | Yes      | Lowercase kebab-case URL slug (`/<slug>`). **Compact to 4–6 core-topic words** by stripping Indonesian connectors (`dan`, `di`, `yang`, `dari`, `dalam`, `sebagai`, `terhadap`, `melalui`, `atas`, `untuk`). Examples: `kerusakan-alam-persoalan-moral-peradaban`, `manajemen-energi-teknologi-era-modern`, `tafsir-ekologis-media-dakwah-digital`. _(Note: `validate.ts` emits a harmless warning when frontmatter `slug` is shorter than `manifest.json`'s filename slug; keep `manifest.json` slugs unchanged so file paths stay stable.)_ |
| `excerpt`          | Yes      | **Use the exact summary from the matching Canva poster or thumbnail** in `references/post-posters-and-thumbnails.pdf` whenever available. Verify the chapter title and author because pagination and artwork can change between exports. Sanity warns above 300 characters.                                                                                                                                                                                                                                                                   |
| `authorSlug`       | Yes      | Exact published `slug.current` of an `author` document in Sanity (`"tbd"` only for unassigned drafts that are not ready to import).                                                                                                                                                                                                                                                                                                                                                                                                           |
| `editionSlug`      | No       | Defaults to `manifest.anthology.editionSlug` (`"mufassir-summit-2026"`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `categories`       | Yes      | Array of existing Sanity category slugs: `tafsir-tematik`, `etika-kontemporer`, `epistemologi-ushul`, `perempuan-keadilan`. Always include `"tafsir-tematik"`; add a second category only when clearly central (e.g., `"etika-kontemporer"` for digital media/ethics).                                                                                                                                                                                                                                                                        |
| `tags`             | Yes      | Array of existing Sanity tag slugs (`[]` if none).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `publishedAt`      | No       | ISO-8601 datetime string; defaults to import timestamp if omitted.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `bookPages`        | No       | Printed book page range (e.g. `"140-148"`), metadata for human review.                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `sourceFootnotes`  | No       | Original book footnote range (e.g. `"106-123"` or `"none"`), metadata for auditability.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `featuredImage`    | No       | Repo-relative path to the chapter's cover thumbnail (`references/chapters/thumbnails/<id>-<slug>.webp`). Validated on disk by `validate.ts`.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `featuredImageAlt` | No       | Custom alt text for `featuredImage`; defaults to `title`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `authorAvatar`     | No       | Repo-relative path to the author's profile photo (`references/profile-pictures/...`). Validated on disk by `validate.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                     |

---

## 3. Body Formatting Rules

Enforced by `scripts/import-anthology/markdown-to-pt.ts`:

- **No H1 (`#`):** The article title comes from frontmatter. Start section headings at `##` (H2), subsections at `###` (H3) or `####` (H4).
- **Strip book chrome:** Remove running headers (chapter/book titles at page tops), page numbers, chapter-opener title/author banners, and footnote divider rules.
- **Clean paragraph flow:** Rejoin paragraphs split across page breaks. Remove soft hyphens (`\u00AD`) and broken line-wrap hyphens (`kata- kata`). Preserve real Indonesian reduplication hyphens (`pantai-pantai`, `langkah-langkah`).
- **Inline & block formatting:** Preserve italics (`*...*`), bold (`**...**`), ordered/unordered lists, and blockquotes (`> ...`) faithfully from the rendered PNGs. Watch out for PDF italic bleed immediately after verse translations (e.g., Ch. `13` pp. 141–142) and separate prose commentary cleanly into normal paragraphs.
- **GFM tables:** Standard Markdown pipe tables (`| ... |`) convert directly to Sanity v6 native `table` blocks with `headerRows: 1` (used for Ch. `12` Tabel 1; merge multi-page tables and drop the repeated header row on the second page).
- **No unsupported code fences:** Only ` ```ayat ` fenced code blocks are permitted; any other fenced code block triggers a validation error.

---

## 4. Footnote Recalculation Rules

Because anthology articles are published independently and out of book order, **every chapter's footnotes must start at `1`**:

1. Renumber all footnote markers sequentially `[^1]`, `[^2]`, ..., `[^N]` in exact order of first appearance in the body.
2. Place all footnote definitions at the bottom of the Markdown file, **one single-line paragraph per definition**, matching `1..N` strictly 1-to-1 with inline markers.
3. Record the original book footnote range in frontmatter `sourceFootnotes` (e.g., `"106-123"`).
4. **How Sanity & Astro render them:** `markdown-to-pt.ts` stores footnotes as inline `footnote` mark annotations (`markDefs`) attached to the trailing token of the annotated phrase — with no hardcoded numbers. `SanityPortableText.astro` numbers them sequentially in span appearance order (`[1]`, `[2]`, ...) and `src/styles/theme.css` applies `scroll-margin-top: calc(var(--nav-height, 64px) + var(--spacing-6))` to `.footnote-ref` and `.footnote-target` so clicking a footnote clears the sticky navbar.
5. **Mechanical citation cleanup policy:**
   - **Fix obvious mechanical/export bugs** while transcribing (and report them): raw Zotero CSL-JSON or English abstract dumps (Ch. `14` fn. 101 & 104), duplicated DOI prefixes (`https://doi.org/DOI%20:https://doi.org/...`), reversed Arabic in print (`“دسف”` → `“فسد”`), glued URLs (`1.6.http://...`), missing spaces in titles, duplicated page ranges, and clear internal number typos that contradict the same paragraph's body text (Ch. `22` Fatwa MUI `No. 41` → `No. 47`).
   - **Never invent missing bibliographic facts** (e.g., if a source prints `(Bandung: penerbit, 2025)`, drop the placeholder word to `(Bandung, 2025)` rather than guessing a publisher).
   - **Preserve authorial prose & transliteration choices** faithfully unless broken by PDF layout.

---

## 5. Quranic Verse Blocks (` ```ayat `) & Quran.com Sync

> **Mandatory rule (also in `AGENTS.md`):** Never hand-transcribe Quranic Arabic or copy garbled Arabic from PDF text layers. Always fetch or verify authoritative Uthmani script from Quran.com API v4 via `scripts/lib/quran-com.ts` / `scripts/import-anthology/sync-ayat.ts`.

PDF extraction can reverse Arabic text or detach diacritics. The printed book also contains reversed Arabic on p. 24 and in footnote 111 on p. 207.

### Standard full-verse block

During visual transcription, write `"arabic": "PLACEHOLDER"` so `validate.ts` refuses to pass until `sync-ayat.ts` replaces it with verified Uthmani script:

````markdown
```ayat
"reference": "QS. Al-Baqarah [2]: 11–12"
"arabic": "PLACEHOLDER"
"translation": "Dan bila dikatakan kepada mereka: ‘Janganlah kamu membuat kerusakan di muka bumi’. Mereka menjawab: ‘Sesungguhnya kami orang-orang yang mengadakan perbaikan’. Ingatlah, sesungguhnya mereka itulah orang-orang yang membuat kerusakan, tetapi mereka tidak sadar."
```
````

- **Reference syntax:** Always use `QS. <SurahName> [<surahNum>]: <ayah>` or `<start>–<end>` (or comma-separated ayahs). Always verify the surah and ayah numbers against the actual Arabic printed on the PNG — if the book has a typo in the surah/ayah number (e.g., Ch. `12` Tabel 1 printing `(5)` instead of `(55)`/`(54)`), use the verified correct reference and log the book typo.
- **Translation quotes:** Strip redundant outer quotation marks wrapping the entire translation; `AyatQuoteBlock.astro` handles outer smart quotes cleanly when there are no internal dialogue quotes.
- **Mushaf ornament stripping:** `scripts/lib/quran-com.ts` automatically strips Rub El Hizb markers (`۞`, `U+06DE`) when formatting quotes (e.g., `6:141`, `7:31`, `16:90`), while keeping `.quran-cache.json` raw.

### Partial-ayah (fragment) blocks

When the book quotes and translates only a **portion** of an ayah (e.g., Ch. `13` `QS. al-A’raf [7]: 31` or Ch. `18` `QS. Al-Anbiya' [21]: 30`):

1. Run `sync-ayat.ts` first to fetch the authoritative full Uthmani verse into `.quran-cache.json`.
2. Slice the exact Uthmani substring matching the book's translation, prefix/suffix with `...`, and add `"partial": true`:

   ````markdown
   ```ayat
   "reference": "QS. al-A’raf [7]: 31"
   "partial": true
   "arabic": "...وَكُلُوا۟ وَٱشْرَبُوا۟ وَلَا تُسْرِفُوٓا۟ ۚ إِنَّهُۥ لَا يُحِبُّ ٱلْمُسْرِفِينَ"
   "translation": "Makan dan minumlah, tetapi jangan berlebihan. Sungguh, Dia tidak menyukai orang yang berlebih-lebihan."
   ```
   ````
3. `sync-ayat.ts` verifies that the trimmed text (ignoring edge `...`/`…`) is a **verbatim substring** of Quran.com's Uthmani verse and will not overwrite it. `markdown-to-pt.ts` ignores `partial` when emitting the Sanity `ayatQuote` block.

### Non-Quranic & inline Arabic

- Do **not** wrap hadith, lexical roots (`فسد`, `كسب`), or inline Arabic phrases in ` ```ayat `.
- For short inline Quranic clauses (e.g., Ch. `02` p. 14), slice directly from `.quran-cache.json` Uthmani text whenever available.
- For non-Quranic Arabic (hadith, book titles, lexical roots), transcribe right-to-left directly from the rendered PNG and flag its location for review.
