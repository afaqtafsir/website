# Afaq Tafsir Website

Static Astro site backed by **Sanity CMS** (`studio/`), **Pagefind** static search, and **Cloudflare Workers** (static assets + lightweight D1 view-analytics API).

## Architecture

- **Frontend (`/`):** Astro (`output: "static"`) with `@astrojs/cloudflare`. All public content pages are pre-rendered at build time.
- **CMS (`studio/`):** Self-contained Sanity v6 Studio workspace (own `package.json`, `bun.lock`, `cloudflare.config.ts`) with dual workspaces (`production` and `staging`) targeting Sanity project `z7qbny72`.
- **Search:** Build-time static search via Pagefind (`pagefind --site .cloudflare/output/v1/workers/default/assets`), indexing elements marked with `data-pagefind-body`.
- **View Analytics (SSR only):** `src/pages/api/views/[slug].ts` and `src/pages/api/views/popular.ts` (`export const prerender = false`) backed by the Cloudflare D1 `DB` binding (`afaqtafsir-website`).

## Commands

```bash
bun run dev              # Astro dev server against production dataset
bun run dev:staging      # Astro dev server against staging dataset
bun run build            # Static build + Pagefind index (production)
bun run build:staging    # Static build + Pagefind index (staging)
bun run preview          # Preview built site (production)
bun run preview:staging  # Build & preview against staging dataset
bun run typecheck        # astro check
bun run studio:dev       # Start Sanity Studio locally (http://localhost:3333)
bun run studio:typegen   # Extract schema & regenerate src/sanity/types.ts
bun run --cwd studio typecheck  # tsc --noEmit for Studio
```

## Key Files

| Path                        | Purpose                                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `astro.config.mjs`          | Static Astro config + Cloudflare adapter + fonts                                                                                                          |
| `cloudflare.config.ts`      | Cloudflare Worker config (`DB` D1 binding for view analytics; Worker Previews use a separate database)                                                    |
| `migrations/`               | D1 schema for view analytics; apply to both the production and preview databases                                                                          |
| `studio/sanity.config.ts`   | Dual-workspace Sanity Studio (`production` + `staging`)                                                                                                   |
| `studio/src/schemaTypes/`   | Sanity document & block schemas (`article`, `edition`, `page`, `author`, `category`, `tag`, `siteSettings`, `portableText`, `ayatQuote`)                  |
| `src/content.config.ts`     | Build-time `sanityBuildData` collection loader (gated on `SANITY_BUILD_DATA`)                                                                             |
| `src/sanity/client.ts`      | Sanity read client (`PUBLIC_SANITY_DATASET` defaults to `production`)                                                                                     |
| `src/sanity/site-data.ts`   | Shared Sanity read helpers (`getSiteSettings`, `getArticleList`, `getArticleBySlug`) reusing build-cached data in production builds and live reads in dev |
| `src/sanity/queries.ts`     | Typed GROQ queries (`defineQuery`)                                                                                                                        |
| `src/sanity/types.ts`       | Auto-generated Sanity TypeGen output (do not hand-edit; excluded from Biome)                                                                              |
| `src/components/sanity/`    | `SanityImage`, `SanityPortableText`, and custom block/mark renderers                                                                                      |
| `src/layouts/Base.astro`    | Base layout, navigation, theme toggle, search trigger                                                                                                     |
| `src/pages/`                | Static pages + `/api/views/*` SSR endpoints                                                                                                               |
| `scripts/lib/quran-com.ts`  | Reusable Quran.com API v4 Uthmani verse fetcher with Zod validation & local cache                                                                         |
| `scripts/import-anthology/` | PDF splitter, Quranic ayat syncer, Markdown AST validator, and Sanity draft importer                                                                      |
| `docs/anthology-pipeline/`  | Architecture, visual extraction spec, operational runbook, decisions log, and 24-chapter handoff status for Mufassir Summit 2026                          |

## Rules & Conventions

- **Static by default:** Keep public content pages pre-rendered with `getStaticPaths()`. Only API endpoints (`src/pages/api/**`) should opt into `export const prerender = false`.
- **Batched build-time Sanity reads:** Use helpers in `src/sanity/site-data.ts` (`getSiteSettings`, `getArticleList`, `getArticleBySlug`) instead of calling `sanityClient.fetch()` directly in pages/layouts for shared data. During `astro build` (`SANITY_BUILD_DATA`), `src/content.config.ts` fetches `siteSettings` and all article details once per build so Astro's serial prerender loop avoids repeated network round trips while keeping `dev` live.
- **Schema & TypeGen:** Whenever you change `studio/src/schemaTypes/**` or `src/sanity/queries.ts`, run `bun run studio:typegen` to keep `src/sanity/types.ts` in sync.
- **Sanity Icons:** `@sanity/icons` v5 requires subpath imports (e.g. `@sanity/icons/DocumentText`), not root named exports.
- **Images:** Render Sanity images via `<SanityImage />` (`src/components/sanity/SanityImage.astro`) or `urlFor()` (`src/sanity/image.ts`). When styling `<img>` inside `<SanityImage>` from a parent Astro component, use `:global(...)` so scoped styles reach the child component.
- **Pagefind:** Keep `data-pagefind-body` on main article/page containers and `data-pagefind-ignore` on chrome (breadcrumbs, badges, author cards, related grids) so search results stay clean.
- **Author directory (`/penulis`):** Authors with 0 published articles are intentionally filtered out of `/penulis` while still having `/penulis/[slug]` profiles and appearing in Studio pickers.
- **Special editions (`/edisi/[slug]`):** Editions are managed as `edition` documents in Sanity. Edition articles are regular `article` documents linked via `article.edition` and served at the unified `/[slug]` route.
- **Mufassir Summit 2026 / Anthology pipeline:** Whenever a task involves the _Mufassir Summit 2026_ special edition, _Ayat-Ayat Untuk Bumi_ chapters, PDF/thumbnail extraction, author avatar/bio syncing, or Sanity draft imports, read `docs/anthology-pipeline/README.md` and the relevant guides (`EXTRACTION_AND_MARKDOWN_SPEC.md`, `OPERATIONAL_RUNBOOK.md`, `MUFASSIR_SUMMIT_2026_STATUS.md`, `DECISIONS_AND_HISTORY.md`) first before acting.
- **Anthology handoff:** Update `docs/anthology-pipeline/MUFASSIR_SUMMIT_2026_STATUS.md` in the same task whenever chapter readiness, source assets, author assignments or profiles, Sanity status, or editorial blockers change. Record the verified state, the affected datasets for Sanity changes, and any changes to the next actions.
- **Quranic Arabic (`ayatQuote`):** Never hand-transcribe Quranic Arabic or copy garbled Arabic from PDF text layers. Always fetch or verify authoritative Uthmani script from Quran.com API v4 via `scripts/lib/quran-com.ts` (or `bun scripts/import-anthology/sync-ayat.ts --chapters <ids>` for anthology Markdown imports, `--check` to verify).
- **Docs:** Current Cloudflare Free-tier limits live in `docs/CLOUDFLARE_RESOURCE_LIMITS_AND_MONITORING.md`. Historical pre-migration EmDash docs are archived under `docs/archive/emdash/`.
