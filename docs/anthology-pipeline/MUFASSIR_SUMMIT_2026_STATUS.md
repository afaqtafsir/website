# Mufassir Summit 2026 Anthology — Handoff Status

Snapshot of _Ayat-Ayat Untuk Bumi: Membaca Krisis Ekologi Melalui Al-Quran_ (`edition-mufassir-summit-2026`, slug `mufassir-summit-2026`) as of **2026-12-14 (WIB), before noon**.

- **Master PDF:** `references/ayat-ayat-untuk-bumi.pdf` (306 pages, watermark-free, constant offset `PDF page = Book page + 18`).
- **Split PDFs:** All 24 chapters sliced in `references/chapters/pdf/`.
- All 24 chapters have local Markdown. In `production`, 14 articles are published and 8 are scheduled for noon WIB on December 14–17. Two chapters need confirmed authors and artwork.
- **Refreshed Canva export:** `references/post-posters-and-thumbnails-1.pdf` (December 14, 45 pages). The `-2.pdf` download is identical. Pages 41–45 contain the verified landscape covers for chapters `20`, `17`, `08`, `04`, and `24`, respectively. Chapters `07` and `12` are absent from this export.
- **Author bios in Sanity (`production` & `staging`):** `22 / 25` published. Only the 3 contributors who have not submitted the form yet have empty bios: **Imam Nurhidayat**, **M. Fauzan Almurtadho**, and **Muhammad Fitrah Khairunnas**.
- **Queue ordering:** First-come, first-served based on `references/form-response.csv` timestamps.

---

## Resolved Author Assignments

The contributor form had overlapping claims involving chapters `05` and `20`. Both cases were resolved, and `references/chapters/manifest.json` records the confirmed assignments. [Resolution history](./DECISIONS_AND_HISTORY.md)

| Ch.  | Article                                                                                                 | Confirmed author       |
| ---- | ------------------------------------------------------------------------------------------------------- | ---------------------- |
| `05` | Perkembangan Diskursus Ekologi dalam Tafsir: dari Tafsir Klasik Hingga Tafsir Kontemporer               | Lathifah Khairunnisa   |
| `06` | Dari Antroposentrisme Menuju Ekoteosentrisme: Tiga Fase Paradigma Tafsir dalam Merespons Krisis Ekologi | Imtiyaz Zahirah        |
| `20` | Konsumsi, Israf, dan Sampah Plastik: Etika Gaya Hidup dalam Al-Quran                                    | Arifa Nuril Kaunaini   |
| `23` | Takaran Qurani dalam Konsumsi Sehari-hari                                                               | Siti Al-Ayna Mardhiyah |

## 24-Chapter Status Table

| Queue | Ch.  | Author (`authorSlug`)                                           | Book pp. | Pipeline Status                               | Production URL Slug                                | Assets & Notes                                                                                                                                                                   |
| ----: | ---- | --------------------------------------------------------------- | -------- | --------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     1 | `03` | Ahsanurrijal Mafaza (`ahsanurrijal-mafaza`)                     | 22–30    | **Published (`staging` + `prod`)**            | `kerusakan-alam-persoalan-moral-peradaban`         | Thumb & avatar live. A separate draft of the published article also exists in `staging`.                                                                                         |
|     2 | `11` | Moh. Amir Faizal Firdaus (`moh-amir-faizal-firdaus`)            | 111–123  | **Published (`staging` + `prod`)**            | `manajemen-energi-teknologi-era-modern`            | Thumb & avatar live.                                                                                                                                                             |
|     3 | `13` | Feliza Melodia Nur Kusumah (`feliza-melodia-nur-kusumah`)       | 140–148  | **Published (`staging` + `prod`)**            | `tafsir-ekologis-media-dakwah-digital`             | Thumb & avatar live; `7:31` marked `partial: true`.                                                                                                                              |
|     4 | `19` | Khoirotul A'yun (`khoirotul-ayun`)                              | 204–213  | **Published (`staging` + `prod`)**            | `kausalitas-moral-kerusakan-lingkungan`            | Thumb & avatar live; fn. `[^6]` reversed `دسف` fixed to `فسد`.                                                                                                                   |
|     5 | `22` | Imam Tabroni (`imam-tabroni`)                                   | 234–240  | **Published (`staging` + `prod`)**            | `tragedi-plastik-lautan-tafsir-al-quran`           | Thumb & avatar live; fn. `[^8]` Fatwa MUI `41` → `47` fixed.                                                                                                                     |
|     6 | `23` | Siti Al-Ayna Mardhiyah (`siti-al-ayna-mardhiyah`)               | 241–251  | **Published (`prod`)**                        | `takaran-qurani-konsumsi-sehari-hari`              | Published Dec 10 with thumb & avatar. Corrected Canva cover and excerpt on PDF p. 30. The approved cover spells her name Siti Alayna Mardiah.                                    |
|     7 | `18` | Syifa Aulia (`syifa-aulia`)                                     | 189–202  | **Published (`staging` + `prod`)**            | `etika-konservasi-air-ketahanan-pangan`            | Thumb & avatar live; `21:30` marked `partial: true`.                                                                                                                             |
|     8 | `05` | Lathifah Khairunnisa (`lathifah-khairunnisa`)                   | 40–51    | **Published (`prod`)**                        | `diskursus-ekologi-tafsir-klasik-kontemporer`      | Published Dec 10 with thumb & avatar. Cover and excerpt on PDF p. 31 in the corrected export.                                                                                    |
|     9 | `10` | Deshinta Ariyanti (`deshinta-ariyanti`)                         | 99–110   | **Published (`prod`), Dec 11**                | `kearifan-lokal-puisi-film-semesta`                | Thumb & avatar linked; poster excerpt applied; `0 errors`.                                                                                                                       |
|    10 | `16` | Aida Samrotul Puadah, S.Ag. (`aida-samrotul-puadah`)            | 169–179  | **Published (`prod`), Dec 11**                | `urbanisasi-krisis-kota-tafsir-sosial`             | Thumb & avatar linked; poster excerpt applied; `16:90` `۞` stripped.                                                                                                             |
|    11 | `14` | Nasywa Fadila Hanifa (`nasywa-fadila-hanifa`)                   | 150–158  | **Published (`prod`), Dec 12**                | `tradisi-sasi-pelestarian-alam`                    | Thumb & avatar linked; Zotero JSON/abstract dumps trimmed in `[^3]` & `[^6]`; `6:141` `۞` stripped.                                                                              |
|    12 | `21` | Winda Nadia Putri Noer Latief (`winda-nadia-putri-noer-latief`) | 223–233  | **Published (`prod`), Dec 12**                | `perubahan-iklim-krisis-ekologi-kontemporer`       | Thumb & avatar linked; poster excerpt applied; `0 errors`.                                                                                                                       |
|    13 | `15` | Nurul Fahdilah (`nurul-fahdilah`)                               | 159–168  | **Published (`prod`), Dec 13**                | `maqashid-syariah-perlindungan-lingkungan`         | Thumb & avatar linked; broken DOI (`[^2]`), placeholder publisher (`[^1]`), title spacing (`[^6]`), and duplicate pages (`[^22]`) cleaned.                                       |
|    14 | `02` | Jamil Burhanuddin (`jamil-burhanuddin`)                         | 10–21    | **Published (`prod`), Dec 13**                | `eksploitasi-alam-kritik-antroposentrisme`         | Thumb & avatar linked; 0 standalone `ayat` blocks (8 inline citations matching printed layout).                                                                                  |
|    15 | `06` | Imtiyaz Zahirah (`imtiyaz-zahirah`)                             | 52–65    | **Scheduled (`prod`), Dec 14**                | `tafsir-ekologis-antroposentrisme-ekoteosentrisme` | Cover and excerpt from Canva PDF p. 38. Avatar linked.                                                                                                                           |
|    16 | `01` | Nur Aulia Saffanatul Husna (`nur-aulia-saffanatul-husna`)       | 2–9      | **Scheduled (`prod`), Dec 14**                | `ekoteologi-relasi-manusia-alam`                   | Cover and excerpt from Canva PDF p. 39. Avatar linked. On book p. 8, assigned the Nasr citation to source fn. 69 and rejoined the split Rohman–Kholid citation as source fn. 70. |
|    17 | `09` | Sonia Mala Hayati (`sonia-mala-hayati`)                         | 88–98    | **Scheduled (`prod`), Dec 15**                | `budaya-sastra-film-kesadaran-ekologis`            | Cover and excerpt from Canva PDF p. 40. Avatar linked. Repaired the Islamweb citation in source fn. 15.                                                                          |
|    18 | `20` | Arifa Nuril Kaunaini (`arifa-nuril-kaunaini`)                   | 214–222  | **Scheduled (`prod`), Dec 15**                | `konsumsi-israf-sampah-plastik`                    | Landscape cover and excerpt verified on Canva PDF p. 41. Arifa’s cover replaces the WebP with Siti’s name and photo.                                                             |
|    19 | `17` | Khansa Mujahidah Syafaruddin (`khansa-mujahidah-syafaruddin`)   | 180–188  | **Scheduled (`prod`), Dec 16**                | `kearifan-lokal-nusantara-tafsir-ekologis`         | Landscape cover and excerpt verified on Canva PDF p. 42.                                                                                                                         |
|    20 | `08` | Yopi Gustian Abdillah (`yopi-gustian-abdillah`)                 | 78–87    | **Scheduled (`prod`), Dec 16**                | `green-campus-transformasi-ekologis`               | Landscape cover and excerpt verified on Canva PDF p. 43. The exported cover uses a silhouette.                                                                                   |
|    21 | `04` | Karvina Sukma (`karvina-sukma`)                                 | 31–39    | **Scheduled (`prod`), Dec 17**                | `khalifah-amanah-tanggung-jawab-ekologis`          | Landscape cover and excerpt verified on Canva PDF p. 44. Ibn Katsir’s Arabic quote on book p. 32 is preserved as a blockquote.                                                   |
|    22 | `24` | Dinda Zahrotul Wafdah (`dinda-zahrotul-wafdah`)                 | 252–262  | **Scheduled (`prod`), Dec 17**                | `ngopi-sampah-plastik-larangan-israf`              | Landscape cover and excerpt verified on Canva PDF p. 45. Reattached the separately positioned source fn. 297 marker on book p. 255.                                              |
|     — | `07` | _(Unassigned)_                                                  | 66–76    | **Validated `.md`, needs author and artwork** | `tiga-konsesi-etika-manusia-alam`                  | `authorSlug: tbd` and provisional excerpt. Qur’anic excerpts from 31:20 and 7:56 are verified partial verses.                                                                    |
|     — | `12` | _(Unassigned)_                                                  | 124–139  | **Validated `.md`, needs author and artwork** | `ekoteologi-kampus-kesadaran-krisis-lingkungan`    | `authorSlug: tbd` and provisional excerpt. Merged Tabel 1 (book pp. 135–136) and corrected the printed surah numbers to 55, 54, and 28.                                          |

---

## Immediate Next Actions

1. The eight remaining **Scheduled Drafts** publish to Sanity `production` at **12:00 WIB (05:00 UTC)**. After each batch is published in Sanity, trigger the website rebuild from the Production Studio **Deploy** tab. [Publishing workflow](../editorial-and-publishing-workflow.md)

   | Date (WIB) | Chapters   |
   | ---------- | ---------- |
   | Dec 14     | `06`, `01` |
   | Dec 15     | `09`, `20` |
   | Dec 16     | `17`, `08` |
   | Dec 17     | `04`, `24` |
2. The scheduled versions for `20`, `17`, `08`, `04`, and `24` have verified 1920 × 1080 WebP covers and author references. Their profile photos are available locally for a separate Sanity avatar update.
3. Confirm the authors of `07` and `12` when their form responses arrive. Update the manifest and Markdown author slugs, sync the author profiles in Sanity, and prepare the artwork and final excerpts.
4. Redeploy Sanity Studio (`studio/`) so the new **Penulis per Edisi** sidebar view appears on `studio.afaqtafsir.id`.
