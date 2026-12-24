# Editorial and Publishing Workflow

How to write, organize, preview, and publish content on **afaqtafsir.id** using Sanity Studio (`studio/`) and Cloudflare Workers Builds.

---

## 1. How Publishing Works (No Auto-Build Spam)

`afaqtafsir.id` is a **static site**. Astro fetches content from Sanity during `bun run build` and publishes static HTML, RSS, and the Pagefind search index.

To avoid firing a Cloudflare build on every small edit or typo fix:

- Clicking **Publish** on an article, author, edition, page, or site setting saves it to Sanity's `production` dataset, **without** triggering a website rebuild.
- You can publish or edit as many documents as you want in one session.
- When you are ready for your changes to appear on `afaqtafsir.id`, open the **Deploy** tab in the Production Studio workspace and click **Rebuild Website Sekarang**.

### Under the hood

- Clicking **Rebuild Website Sekarang** updates the hidden singleton document `_id: "deployTrigger"` (`_type == "deployTrigger"`).
- A Sanity webhook on the `production` dataset (filtered to `_type == "deployTrigger"`) sends a `POST` request to the Cloudflare Deploy Hook for `afaqtafsir-website`.
- Cloudflare runs `bun run build` (~15–20 seconds) and deploys the updated static site.

---

## 2. Publishing a Regular Article

1. In Sanity Studio (**Production** workspace), open **Artikel** → **Create**.
2. Fill in the **Konten** tab:
   - **Judul Artikel**, **Slug** (click _Generate_), optional **Subjudul**, and **Ringkasan / Excerpt** (aim for < 300 characters).
   - **Gambar Sampul** with descriptive **Alternative Text** (and optional credit/caption).
   - **Isi Artikel & Kajian**: Portable Text editor supporting headings, blockquotes, inline images, **Kutipan Ayat** (`ayatQuote`), **Catatan Kaki** (`footnote` annotation), and **Superscript** (`sup`).
3. Fill in the **Metadata & Taksonomi** tab:
   - **Tanggal Terbit**, **Penulis** (at least one), **Kategori**, and **Tag**.
   - Leave **Edisi Khusus** empty for regular articles.
4. Optional — configure homepage placement in the **Penempatan Beranda** tab:
   - **Slot Hero Bento:** `Lead Hero Bento (Utama)` (top-left main slot) or `Secondary Hero Bento (Samping)` (4 side cards).
   - **Artikel Pilihan (Fokus Tematik):** independent toggle for the _Fokus Tematik_ section (an article can be in both Hero Bento and Fokus Tematik).
5. Click **Publish**, then trigger a rebuild from the **Deploy** tab when ready.

---

## 3. Working with Special Editions (`Edisi Khusus`)

Special editions (such as **Mufassir Summit 2026**) are managed as **`edition`** documents in the same `production` dataset — not a separate dataset.

### Adding an article to an existing Special Edition

1. Go to **Artikel** (not _Edisi Khusus_) and create a regular article.
2. Select the writer in **Penulis**. (All Mufassir Summit 2026 contributors are already in the picker; once an author has at least one published article, they automatically appear in `/penulis`.)
3. Under **Metadata & Taksonomi → Edisi Khusus**, select the edition (e.g., **Mufassir Summit 2026**).
4. Click **Publish**, then run **Deploy → Rebuild Website Sekarang**.

What happens automatically on rebuild:

- The article is served at the unified URL `/<article-slug>` (with an edition pill, colophon card, same-edition related articles, Pagefind indexing, RSS inclusion, and D1 view tracking).
- The edition hub `/edisi/<edition-slug>` updates its published count and article grid.
- The homepage spotlight updates its published count and 3-article preview strip.
- Both views show progress toward the target for active series. Mufassir Summit 2026 closed after its deadline and displays only the published count.

### Managing or launching a Special Edition

Open **Edisi Khusus** in Studio to:

- Update edition metadata (title, theme quote, anthology title, description, colophon, schedule, cadence, target article count, campus count, partner logos, Instagram handle/URL, editors, and contributors list).
- Toggle **Tampilkan Spotlight di Beranda** (`isFeaturedOnHome`) to show or hide the edition spotlight card at the top of the homepage.
- Create a brand-new `edition` document for future collaborations — its static page will automatically be generated at `/edisi/<new-slug>` on the next build.

---

## 4. Managing Authors (`/penulis`)

- Every author has a static profile page at `/penulis/<author-slug>`.
- The `/penulis` directory intentionally shows **only authors with at least 1 published article**, so pre-seeded contributors (like upcoming special-edition writers) remain available in Studio pickers without cluttering `/penulis` with empty profiles.
- As soon as a contributor's first article is published and rebuilt, they automatically appear on `/penulis`.

---

## 5. Testing Safely on Staging

Studio includes a **Staging** workspace (`/staging`, targeting Sanity's `staging` dataset) so you can test new layouts, schemas, or draft content without touching `production`:

```bash
bun run dev:staging      # live Astro dev server against staging dataset
bun run preview:staging  # full static build + Pagefind + preview against staging
```

Note: The **Deploy** tab is only mounted on the **Production** workspace and only triggers production rebuilds.

---

## 6. Developer Maintenance Notes

### After changing schemas or GROQ queries

Whenever you edit `studio/src/schemaTypes/**` or `src/sanity/queries.ts`, regenerate types:

```bash
bun run studio:typegen
```

Verify both workspaces before pushing:

```bash
bun run typecheck
bun run --cwd studio typecheck
bun run build
```

### Cloudflare Workers Builds split (`website` vs. `studio`)

Both Workers connect to the same GitHub repository with isolated build triggers:

| Worker               | Root directory | Include watch paths | Exclude watch paths | Build command   | Deploy command   | Preview build command   | Preview command          |
| -------------------- | -------------- | ------------------- | ------------------- | --------------- | ---------------- | ----------------------- | ------------------------ |
| `afaqtafsir-website` | `/`            | `*`                 | `studio/*`          | `bun run build` | `bun run deploy` | `bun run build:preview` | `bun run deploy:preview` |
| `afaqtafsir-studio`  | `/studio/`     | `studio/*`          | _(empty)_           | `bun run build` | `bun run deploy` | `bun run build`         | `bun run deploy:preview` |
