# Anthology Pipeline Operational Runbook

Day-to-day procedures, safety invariants, and troubleshooting notes accumulated while building and operating the *Ayat-Ayat Untuk Bumi* (**Mufassir Summit 2026**) import pipeline.

---

## 1. Preparing Source Assets

### A. Splitting the master anthology PDF
When the master PDF (`references/ayat-ayat-untuk-bumi.pdf`) is updated or new chapters are added to `references/chapters/manifest.json`:

```bash
bun scripts/import-anthology/split-pdf.ts                  # all 24 chapters
bun scripts/import-anthology/split-pdf.ts --chapters 05,23 # selected chapters
```

- Uses `qpdf` for lossless page-range slicing (`pdfPages` in `manifest.json`).
- **Page offset invariant:** For *Ayat-Ayat Untuk Bumi* (306 pages), `PDF page = Book page + 18` holds across the entire book.

### B. Extracting 16:9 website thumbnails from the Canva PDF
`references/post-posters-and-thumbnails.pdf` is a 32-page Canva export:
- Pages `1–18` (`810 × 1012.5 pt`, 4:5 portrait): Instagram posters.
- Pages `19–32` (`1440 × 810 pt`, 16:9 landscape): Website article thumbnails.

At **96 DPI**, `1440 × 810 pt` renders to exact **1920 × 1080** Full HD:

```bash
# Render specific page range (example: pages 19..32) to PNG, then convert to WebP
mkdir -p /tmp/thumb-pngs references/chapters/thumbnails
pdftoppm -png -r 96 -f 19 -l 32 references/post-posters-and-thumbnails.pdf /tmp/thumb-pngs/page
magick /tmp/thumb-pngs/page-21.png -quality 90 \
  references/chapters/thumbnails/13-menanam-kesadaran-di-ruang-digital-tafsir-ekologis-media-islam.webp
```

Verify dimensions and inspect visually before linking in frontmatter:
```bash
magick identify -format "%f: %wx%h (%b)\n" references/chapters/thumbnails/*.webp
```

---

## 2. Batch Extraction & Publishing Workflow

For each batch of chapters:

1. **Confirm `authorSlug` in `references/chapters/manifest.json`** against published Sanity authors (`*[_type == "author"]{name, "slug": slug.current}`).
2. **Render chapter PDF pages to PNGs:**
   ```bash
   pdf-oxide render --dpi 140 -o /tmp/pages/<id> references/chapters/pdf/<id>-<slug>.pdf
   ```
3. **Transcribe visually into `references/chapters/md/<id>-<slug>.md`** following [`EXTRACTION_AND_MARKDOWN_SPEC.md`](./EXTRACTION_AND_MARKDOWN_SPEC.md):
   - Use `"arabic": "PLACEHOLDER"` in all ```` ```ayat ```` blocks.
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

| Issue | Root Cause | Resolution |
| --- | --- | --- |
| `pdftohtml` fails with *"Copying of text from this document is not allowed"* | PDF permission flags on early copies | Use `qpdf` for slicing and `pdf-oxide render` (or `pdftoppm`) for visual PNG extraction. |
| `pdf-oxide reorder` rejects partial page list | Requires all 306 pages to be listed | Use `qpdf <src> --pages . <start>-<end> -- <out>` (implemented in `split-pdf.ts`). |
| `sanity datasets import -d <dataset> --replace -` (stdin) imports `0` documents | Sanity CLI's stdin reader skips/drops piped NDJSON silently | Write NDJSON to a temp file in `os.tmpdir()` and clean up in `finally` (implemented in `import.ts`). |
| Spaces/parentheses in image filenames (e.g. `IMG_8907 - Feliza Melodia Nur Kusumah.webp`) | Unencoded `file://` URLs break URI parsing | Encode via Node's `pathToFileURL(absPath).href` — `@sanity/import` decodes via `fileURLToPath()` and deduplicates by buffer SHA-1 hash. |
| Studio browser error: `Content at https://studio.afaqtafsir.id/... may not load or link to file:///` | Drag-and-drop from Linux file managers passes `file:///` URI | Use Studio's **Upload** file picker button (or script `_sanityAsset` import). |
| Studio browser error: `Loading module ... browserUpload-*.js blocked because of disallowed MIME type ("text/html")` | Open Studio tab cached old JS chunk hashes after a Cloudflare SPA redeploy; missing chunk fell back to `index.html` | Hard reload Studio (`Ctrl+Shift+R`). |
| `astro check` fails in sandbox with `EROFS` creating `~/.config/astro` | Read-only home config inside terminal sandbox | Run `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp bun run typecheck`. |
| `tsc --noEmit` on `scripts/` fails on `Bun.*` or `.ts` imports | `@types/bun` is not installed; scripts use Node APIs and `.ts` import extensions | Keep scripts on Node built-ins (`process.argv`, `node:child_process`, `node:url`) and typecheck with `bunx tsc --ignoreConfig --noEmit --allowImportingTsExtensions --target es2022 --module esnext --moduleResolution bundler --strict --skipLibCheck --types node <files>`. |
| `sanity login` / `sync-ayat.ts` / `import.ts` / `studio:typegen` fail in sandbox | Require host `~/.config/sanity` credentials or outbound network access | Run those specific commands outside the sandbox; keep `validate.ts`, `sync-ayat.ts --check` (cached), `tsc`, `biome`, and `astro check` sandboxed. |
| Verse box padding collapsed or wrong Arabic font | `var(--spacing-7)` was undefined in `tokens.css`; `theme.css` had cyclic `--font-arabic: var(--font-arabic, ...)` and `Base.astro` didn't mount `<Font cssVariable="--font-arabic" />` | Fixed in `f74fa32`; keep Arabic font tokens owned by Astro `<Font>` + `AyatQuoteBlock.astro`. |
