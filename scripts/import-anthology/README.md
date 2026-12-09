# Anthology Import Pipeline (`Ayat-Ayat Untuk Bumi`)

Reusable pipeline for splitting the anthology PDF, syncing authoritative Quran.com Uthmani Arabic, validating per-chapter intermediate Markdown, and importing drafts (plus cover thumbnails and author avatars) into Sanity CMS.

For the full extraction spec, operational runbook, troubleshooting guide, and live 24-chapter handoff status, see [`docs/anthology-pipeline/README.md`](../../docs/anthology-pipeline/README.md).

## Directory Layout

- `references/ayat-ayat-untuk-bumi.pdf` — Master PDF (gitignored)
- `references/chapters/manifest.json` — 24-chapter metadata & PDF page ranges (gitignored)
- `references/chapters/pdf/` — Per-chapter PDFs for side-by-side editorial review (gitignored)
- `references/chapters/md/` — Intermediate Markdown files with GFM footnotes (`[^1]..[^N]`) and ` ```ayat ` blocks (gitignored)
- `references/chapters/thumbnails/` — Extracted 16:9 WebP article cover thumbnails (gitignored)
- `references/profile-pictures/` — Author profile photos referenced via `authorAvatar` frontmatter (gitignored)

## Commands

```bash
# 1. Split master PDF into per-chapter PDFs (all or selected)
bun scripts/import-anthology/split-pdf.ts
bun scripts/import-anthology/split-pdf.ts --chapters 03,11

# 2. Sync authoritative Uthmani Arabic from Quran.com API v4 (Zod-validated & cached)
bun scripts/import-anthology/sync-ayat.ts --chapters 03,11
bun scripts/import-anthology/sync-ayat.ts --chapters 03,11 --check

# 3. Validate Markdown (frontmatter, sequential 1..N footnotes, ayat blocks, PDF artifact leaks)
bun scripts/import-anthology/validate.ts --chapters 03,11

# 4. Dry-run import against staging or production (verifies Sanity author/edition/category slugs)
bun scripts/import-anthology/import.ts --chapters 03,11 --dataset staging --dry-run

# 5. Import as idempotent drafts into staging or production (uses existing `sanity login` session)
bun scripts/import-anthology/import.ts --chapters 03,11 --dataset staging
bun scripts/import-anthology/import.ts --chapters 03,11 --dataset production
```

## Notes

- Imports default to `drafts.article-aab-ch-<id>` so re-runs update drafts idempotently without publishing live content.
- Authentication uses your existing Sanity CLI session (`sanity datasets import`) automatically—no static API write token needed. (Set `SANITY_API_WRITE_TOKEN` only if running in headless CI, or pass `--ndjson` to inspect raw NDJSON output.)
- Footnotes in Sanity are stored as inline `footnote` annotations with no hardcoded numbers, so every standalone article starts at `1` automatically.
- Optional frontmatter `featuredImage` (plus optional `featuredImageAlt`, defaulting to `title`) and `authorAvatar` accept repo-relative image paths and upload automatically via Sanity's `_sanityAsset` (`image@file://...`) in CLI session mode or `client.assets.upload()` when a write token is set. Existing Sanity author avatars are preserved by default unless `--overwrite-avatars` is passed.
- Use `--publish` only if you intentionally want to write directly to the published document ID instead of a draft.
