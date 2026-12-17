# Anthology Pipeline Operational Runbook

Day-to-day procedures, safety invariants, and troubleshooting notes accumulated while building and operating the _Ayat-Ayat Untuk Bumi_ (**Mufassir Summit 2026**) import pipeline.

---

## 1. Preparing Source Assets

### A. Splitting the master anthology PDF

When the master PDF (`references/ayat-ayat-untuk-bumi.pdf`) is updated or new chapters are added to `references/chapters/manifest.json`:

```bash
bun scripts/import-anthology/split-pdf.ts                  # all 24 chapters
bun scripts/import-anthology/split-pdf.ts --chapters 05,23 # selected chapters
```

- Uses `qpdf` for lossless page-range slicing (`pdfPages` in `manifest.json`).
- **Page offset invariant:** For _Ayat-Ayat Untuk Bumi_ (306 pages), `PDF page = Book page + 18` holds across the entire book.

### B. Extracting 16:9 website thumbnails from the Canva PDF

Keep `references/post-posters-and-thumbnails.pdf` intact. It contains both 4:5 Instagram posters and 16:9 website thumbnails, and `pdftoppm` can render a selected page directly. Repeat the lookup on each new Canva export because page numbers can change.

Search for a distinctive part of the chapter title. `pdftotext` separates pages with form feeds, so `awk` can print the original PDF page numbers for both posters and thumbnails.

```bash
canva_pdf=references/post-posters-and-thumbnails.pdf
title_fragment='Takaran Qurani'
pdftotext -layout "$canva_pdf" - |
  awk -v phrase="$title_fragment" 'BEGIN { RS = "\f" } index(tolower($0), tolower(phrase)) { print NR }'
```

In the corrected export, this returns pages 8 and 30 for Siti Al-Ayna Mardhiyah's chapter. Check the sizes of the returned pages and pick the 16:9 candidate. If text search yields no match, try a shorter fragment or the author's name, then browse the landscape pages visually if needed.

```bash
for candidate in 8 30; do
  pdfinfo -f "$candidate" -l "$candidate" "$canva_pdf" | rg '^Page\s+\d+\s+size:'
done
```

Page 8 is the `810 × 1012.5 pt` poster. Page 30 is the `1440 × 810 pt` website thumbnail, which renders to **1920 × 1080** at **96 DPI**.

```bash
page=30 # Replace with the 16:9 page from the current export.
work_dir=$(mktemp -d)
pdftoppm -png -r 96 -f "$page" -l "$page" -singlefile "$canva_pdf" "$work_dir/cover"
```

Open `cover.png` and verify the chapter title, author name, photo, and excerpt together. An earlier export paired Siti's photo with chapter `20`'s title and excerpt. If any of those details conflict with the intended chapter, resolve the mismatch before using the artwork or excerpt.

Save the verified cover using the chapter ID and manifest slug, then check its dimensions before linking it in frontmatter.

```bash
mkdir -p references/chapters/thumbnails
thumbnail=references/chapters/thumbnails/23-takaran-qurani-dalam-konsumsi-sehari-hari.webp
magick "$work_dir/cover.png" -quality 90 "$thumbnail"
magick identify -format "%f: %wx%h (%b)\n" "$thumbnail"
```

---

## 2. Batch Extraction & Publishing Workflow

For each batch of chapters:

1. **Confirm `authorSlug` in `references/chapters/manifest.json`** against published Sanity authors (`*[_type == "author"]{name, "slug": slug.current}`).
2. **Render the chapter and extract a prose first pass.** This example uses the split PDF for chapter `02`.

   ```bash
   chapter_pdf=references/chapters/pdf/02-eksploitasi-alam-dan-kritik-al-quran-terhadap-antroposentrisme.pdf
   work_dir=$(mktemp -d)
   pdf-oxide render --dpi 140 -o "$work_dir/pages" "$chapter_pdf"
   pdftotext -layout "$chapter_pdf" "$work_dir/prose.txt"

   # Optional second view for italics and superscripts, if pdf2md is installed
   pdf2md --raw --pages "$chapter_pdf" > "$work_dir/inspector.md"
   ```
3. **Prepare `references/chapters/md/<id>-<slug>.md`** following the [extraction spec](./EXTRACTION_AND_MARKDOWN_SPEC.md). Compare the draft against every rendered page for omitted lines, reading order, formatting, and footnote anchors.
   - Use `"arabic": "PLACEHOLDER"` in all ` ```ayat ` blocks.
   - Use compact core-topic `slug` and exact Canva poster `excerpt`.
   - Link `featuredImage` and `authorAvatar` repo-relative paths.
4. **Sync and verify Quranic Arabic:**

   ```bash
   bun scripts/import-anthology/sync-ayat.ts --chapters <ids>
   # If any chapter has partial-ayah quotes, slice from the synced Uthmani text and add "partial": true
   bun scripts/import-anthology/sync-ayat.ts --chapters <ids> --check
   ```
5. **Validate Markdown & local image paths:**

   ```bash
   bun scripts/import-anthology/validate.ts --chapters <ids>
   ```

   Expect **0 errors**. Soft warnings for `excerpt > 300 chars` (poster summaries) and compact frontmatter `slug` differing from manifest filename slug are expected.
6. **Dry-run against the target dataset:**

   ```bash
   bun scripts/import-anthology/import.ts --chapters <ids> --dataset production --dry-run
   ```

   Confirm every chapter reports `thumb=OK` and the expected `avatar=WILL-UPLOAD` (or `EXISTS(skip)` if already uploaded).
7. **Import drafts + images:**

   ```bash
   # Optional staging test first:
   bun scripts/import-anthology/import.ts --chapters <ids> --dataset staging

   # Production drafts:
   bun scripts/import-anthology/import.ts --chapters <ids> --dataset production
   ```
8. **Review & publish in Sanity Studio (`https://studio.afaqtafsir.id`):**
   - Open **Artikel per Edisi → Mufassir Summit 2026** to review each draft (`drafts.article-aab-ch-<id>`).
   - Open **Penulis per Edisi → Mufassir Summit 2026** to verify author bio/affiliation and set face **hotspot** on non-square avatars if needed.
   - Click **Publish** on reviewed articles, then go to **Deploy → Rebuild Website Sekarang** once your session's edits are complete.

---

## 3. Safety Invariants

- **Idempotent article drafts:** `import.ts` writes to `drafts.article-aab-ch-<id>` with `--replace` by default. Re-running updates the draft cleanly without publishing live content.
- **Non-destructive author avatar updates:** Published `author` documents already hold `name`, `slug`, `affiliation`, and `bio`. Because `sanity datasets import --replace` replaces whole documents, `import.ts` fetches the **full published `author` document** (`_id, _type, name, slug, affiliation, bio, avatar, legacyId`) and spreads all existing fields when attaching `avatar`.
- **Existing avatars are protected:** By default, `import.ts` skips authors who already have `avatar.asset` in the target dataset so manual Studio uploads/crops are never overwritten. Pass `--overwrite-avatars` only when intentionally replacing them.
- **Deduplicated author updates:** If multiple chapters in one batch share an author, `import.ts` emits only one `author` document in the NDJSON so `@sanity/import` never fails with duplicate `_id` errors.
- **Sanity assets are dataset-scoped:** Images uploaded in `staging` do **not** automatically exist in `production`. For manual Studio edits, upload final thumbnails/avatars once directly in `production` drafts; for scripted imports, `import.ts` uploads local files cleanly to whichever `--dataset` you target.
- **Syncing author bios from CSV:** Use `setIfMissing` patches (e.g., via Sanity MCP `patch_documents` + `publish_documents`) so existing manually edited bios are never overwritten. Always clean broken UTF-8 replacement characters (`\uFFFD`) and use the latest row if a writer submitted the form twice.

---

## 4. Known Pitfalls & Verified Fixes

| Issue                                                                                                               | Root Cause                                                                                                                                                                             | Resolution                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pdftohtml` fails with _"Copying of text from this document is not allowed"_                                        | PDF permission flags on early copies                                                                                                                                                   | Use `qpdf` for slicing and `pdf-oxide render` (or `pdftoppm`) for visual PNG extraction.                                                                                                                                                                                      |
| `pdf-oxide reorder` rejects partial page list                                                                       | Requires all 306 pages to be listed                                                                                                                                                    | Use `qpdf <src> --pages . <start>-<end> -- <out>` (implemented in `split-pdf.ts`).                                                                                                                                                                                            |
| `sanity datasets import -d <dataset> --replace -` (stdin) imports `0` documents                                     | Sanity CLI's stdin reader skips/drops piped NDJSON silently                                                                                                                            | Write NDJSON to a temp file in `os.tmpdir()` and clean up in `finally` (implemented in `import.ts`).                                                                                                                                                                          |
| Spaces/parentheses in image filenames (e.g. `IMG_8907 - Feliza Melodia Nur Kusumah.webp`)                           | Unencoded `file://` URLs break URI parsing                                                                                                                                             | Encode via Node's `pathToFileURL(absPath).href` — `@sanity/import` decodes via `fileURLToPath()` and deduplicates by buffer SHA-1 hash.                                                                                                                                       |
| Studio browser error: `Content at https://studio.afaqtafsir.id/... may not load or link to file:///`                | Drag-and-drop from Linux file managers passes `file:///` URI                                                                                                                           | Use Studio's **Upload** file picker button (or script `_sanityAsset` import).                                                                                                                                                                                                 |
| Studio browser error: `Loading module ... browserUpload-*.js blocked because of disallowed MIME type ("text/html")` | Open Studio tab cached old JS chunk hashes after a Cloudflare SPA redeploy; missing chunk fell back to `index.html`                                                                    | Hard reload Studio (`Ctrl+Shift+R`).                                                                                                                                                                                                                                          |
| `astro check` fails in sandbox with `EROFS` creating `~/.config/astro`                                              | Read-only home config inside terminal sandbox                                                                                                                                          | Run `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp bun run typecheck`.                                                                                                                                                                                                      |
| `tsc --noEmit` on `scripts/` fails on `Bun.*` or `.ts` imports                                                      | `@types/bun` is not installed; scripts use Node APIs and `.ts` import extensions                                                                                                       | Keep scripts on Node built-ins (`process.argv`, `node:child_process`, `node:url`) and typecheck with `bunx tsc --ignoreConfig --noEmit --allowImportingTsExtensions --target es2022 --module esnext --moduleResolution bundler --strict --skipLibCheck --types node <files>`. |
| `sanity login` / `sync-ayat.ts` / `import.ts` / `studio:typegen` fail in sandbox                                    | Require host `~/.config/sanity` credentials or outbound network access                                                                                                                 | Run those specific commands outside the sandbox; keep `validate.ts`, `sync-ayat.ts --check` (cached), `tsc`, `biome`, and `astro check` sandboxed.                                                                                                                            |
| Verse box padding collapsed or wrong Arabic font                                                                    | `var(--spacing-7)` was undefined in `tokens.css`; `theme.css` had cyclic `--font-arabic: var(--font-arabic, ...)` and `Base.astro` didn't mount `<Font cssVariable="--font-arabic" />` | Fixed in `f74fa32`; keep Arabic font tokens owned by Astro `<Font>` + `AyatQuoteBlock.astro`.                                                                                                                                                                                 |
