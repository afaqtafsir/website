# Mufassir Summit 2026 Anthology — Handoff Status

Snapshot of *Ayat-Ayat Untuk Bumi: Membaca Krisis Ekologi Melalui Al-Quran* (`edition-mufassir-summit-2026`, slug `mufassir-summit-2026`) as of **2026-12-10 (WIB)**.

- **Master PDF:** `references/ayat-ayat-untuk-bumi.pdf` (306 pages, watermark-free, constant offset `PDF page = Book page + 18`).
- **Split PDFs:** All 24 chapters sliced in `references/chapters/pdf/`.
- `production` has 8 published articles. Another 6 are validated locally and ready to import, and 10 are awaiting transcription.
- **Author bios in Sanity (`production` & `staging`):** `22 / 25` published. Only the 3 contributors who have not submitted the form yet have empty bios: **Imam Nurhidayat**, **M. Fauzan Almurtadho**, and **Muhammad Fitrah Khairunnas**.
- **Queue ordering:** First-come, first-served based on `references/form-response.csv` timestamps.

---

## Resolved Author Assignments

The contributor form had overlapping claims involving chapters `05` and `20`. Both cases were resolved, and `references/chapters/manifest.json` records the confirmed assignments. [Resolution history](./DECISIONS_AND_HISTORY.md)

| Ch. | Article | Confirmed author |
| --- | --- | --- |
| `05` | Perkembangan Diskursus Ekologi dalam Tafsir: dari Tafsir Klasik Hingga Tafsir Kontemporer | Lathifah Khairunnisa |
| `06` | Dari Antroposentrisme Menuju Ekoteosentrisme: Tiga Fase Paradigma Tafsir dalam Merespons Krisis Ekologi | Imtiyaz Zahirah |
| `20` | Konsumsi, Israf, dan Sampah Plastik: Etika Gaya Hidup dalam Al-Quran | Arifa Nuril Kaunaini |
| `23` | Takaran Qurani dalam Konsumsi Sehari-hari | Siti Al-Ayna Mardhiyah |

## 24-Chapter Status Table

| Queue | Ch. | Author (`authorSlug`) | Book pp. | Pipeline Status | Production URL Slug | Assets & Notes |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | `03` | Ahsanurrijal Mafaza (`ahsanurrijal-mafaza`) | 22–30 | **Published (`staging` + `prod`)** | `kerusakan-alam-persoalan-moral-peradaban` | Thumb & avatar live. A separate draft of the published article also exists in `staging`. |
| 2 | `11` | Moh. Amir Faizal Firdaus (`moh-amir-faizal-firdaus`) | 111–123 | **Published (`staging` + `prod`)** | `manajemen-energi-teknologi-era-modern` | Thumb & avatar live. |
| 3 | `13` | Feliza Melodia Nur Kusumah (`feliza-melodia-nur-kusumah`) | 140–148 | **Published (`staging` + `prod`)** | `tafsir-ekologis-media-dakwah-digital` | Thumb & avatar live; `7:31` marked `partial: true`. |
| 4 | `19` | Khoirotul A'yun (`khoirotul-ayun`) | 204–213 | **Published (`staging` + `prod`)** | `kausalitas-moral-kerusakan-lingkungan` | Thumb & avatar live; fn. `[^6]` reversed `دسف` fixed to `فسد`. |
| 5 | `22` | Imam Tabroni (`imam-tabroni`) | 234–240 | **Published (`staging` + `prod`)** | `tragedi-plastik-lautan-tafsir-al-quran` | Thumb & avatar live; fn. `[^8]` Fatwa MUI `41` → `47` fixed. |
| 6 | `23` | Siti Al-Ayna Mardhiyah (`siti-al-ayna-mardhiyah`) | 241–251 | **Published (`prod`)** | `takaran-qurani-konsumsi-sehari-hari` | Published Dec 10 with thumb & avatar. Corrected Canva cover and excerpt on PDF p. 30. The approved cover spells her name Siti Alayna Mardiah. |
| 7 | `18` | Syifa Aulia (`syifa-aulia`) | 189–202 | **Published (`staging` + `prod`)** | `etika-konservasi-air-ketahanan-pangan` | Thumb & avatar live; `21:30` marked `partial: true`. |
| 8 | `05` | Lathifah Khairunnisa (`lathifah-khairunnisa`) | 40–51 | **Published (`prod`)** | `diskursus-ekologi-tafsir-klasik-kontemporer` | Published Dec 10 with thumb & avatar. Cover and excerpt on PDF p. 31 in the corrected export. |
| 9 | `10` | Deshinta Ariyanti (`deshinta-ariyanti`) | 99–110 | **Validated `.md` (ready to import)** | `kearifan-lokal-puisi-film-semesta` | Thumb & avatar linked; poster excerpt applied; `0 errors`. |
| 10 | `16` | Aida Samrotul Puadah, S.Ag. (`aida-samrotul-puadah`) | 169–179 | **Validated `.md` (ready to import)** | `urbanisasi-krisis-kota-tafsir-sosial` | Thumb & avatar linked; poster excerpt applied; `16:90` `۞` stripped. |
| 11 | `14` | Nasywa Fadila Hanifa (`nasywa-fadila-hanifa`) | 150–158 | **Validated `.md` (ready to import)** | `tradisi-sasi-pelestarian-alam` | Thumb & avatar linked; Zotero JSON/abstract dumps trimmed in `[^3]` & `[^6]`; `6:141` `۞` stripped. |
| 12 | `21` | Winda Nadia Putri Noer Latief (`winda-nadia-putri-noer-latief`) | 223–233 | **Validated `.md` (ready to import)** | `perubahan-iklim-krisis-ekologi-kontemporer` | Thumb & avatar linked; poster excerpt applied; `0 errors`. |
| 13 | `15` | Nurul Fahdilah (`nurul-fahdilah`) | 159–168 | **Validated `.md` (ready to import)** | `maqashid-syariah-perlindungan-lingkungan` | Thumb & avatar linked; broken DOI (`[^2]`), placeholder publisher (`[^1]`), title spacing (`[^6]`), and duplicate pages (`[^22]`) cleaned. |
| 14 | `02` | Jamil Burhanuddin (`jamil-burhanuddin`) | 10–21 | **Validated `.md` (ready to import)** | `eksploitasi-alam-kritik-antroposentrisme` | Thumb & avatar linked; 0 standalone `ayat` blocks (8 inline citations matching printed layout). |
| 15 | `06` | Imtiyaz Zahirah (`imtiyaz-zahirah`) | 52–65 | **Not yet transcribed** | *(TBD)* | Avatar ready. Extract Canva cover from PDF p. 38. |
| 16 | `01` | Nur Aulia Saffanatul Husna (`nur-aulia-saffanatul-husna`) | 2–9 | **Not yet transcribed** | *(TBD)* | Avatar ready (`Saffa na30.webp`). Extract Canva cover from PDF p. 39. Watch for book p. 8 stray superscript `17` & split fn. `69`/`70`. |
| 17 | `09` | Sonia Mala Hayati (`sonia-mala-hayati`) | 88–98 | **Not yet transcribed** | *(TBD)* | Avatar ready. Extract Canva cover from PDF p. 40. |
| 18 | `20` | Arifa Nuril Kaunaini (`arifa-nuril-kaunaini`) | 214–222 | **Not yet transcribed** | *(TBD)* | Avatar ready. Correct portrait poster and excerpt on PDF p. 41. Replace the local landscape WebP, which shows Siti's name and photo. |
| 19 | `17` | Khansa Mujahidah Syafaruddin (`khansa-mujahidah-syafaruddin`) | 180–188 | **Not yet transcribed** | *(TBD)* | Avatar ready (`motion_photo_... - Hai.webp`). Portrait poster on PDF p. 43. Needs a matching landscape cover. |
| 20 | `08` | Yopi Gustian Abdillah (`yopi-gustian-abdillah`) | 78–87 | **Not yet transcribed** | *(TBD)* | Avatar ready. Portrait poster on PDF p. 45 uses a silhouette. Needs a matching landscape cover. |
| 21 | `04` | Karvina Sukma (`karvina-sukma`) | 31–39 | **Not yet transcribed** | *(TBD)* | Avatar ready (`IMG-20260926-WA0011 - Karvina Sukma.webp`, duplicate `(1)` file is byte-identical). Portrait poster on PDF p. 47. Needs a matching landscape cover. |
| 22 | `24` | Dinda Zahrotul Wafdah (`dinda-zahrotul-wafdah`) | 252–262 | **Not yet transcribed** | *(TBD)* | Avatar ready. Portrait poster on PDF p. 49. Needs a matching landscape cover. |
| — | `07` | *(Unassigned)* | 66–76 | **Not yet transcribed** | *(TBD)* | Author has not submitted form yet. |
| — | `12` | *(Unassigned)* | 124–139 | **Not yet transcribed** | *(TBD)* | Author has not submitted form yet. **Contains the anthology's only table (Tabel 1, book pp. 135–136, split across 2 pages)** — merge into one GFM table and fix printed surah number typos `(5)` → `(55)`/`(54)` and `(2)` → `(28)`. |

---

## Immediate Next Actions

1. **Ready to upload immediately (6 validated `.md` chapters with thumbnails & avatars already linked):**
   ```bash
   # Queue #9 & #10 (Deshinta & Aida)
   bun scripts/import-anthology/import.ts --chapters 10,16 --dataset production

   # Queue #11–#14 (Nasywa, Winda, Nurul, Jamil)
   bun scripts/import-anthology/import.ts --chapters 14,21,15,02 --dataset production
   ```
2. **Next chapters to transcribe (in queue order):**
   - `06`, `01`, `09`, `20`, `17`, `08`, `04`, `24`
   - `07`, `12` (once the remaining contributors submit the form; update `manifest.json` + patch their bios in Sanity)
3. **Design follow-ups:**
   - Extract covers for `06`, `01`, and `09` from the current Canva export. Recheck page numbers on the next export using the [Canva lookup in the runbook](./OPERATIONAL_RUNBOOK.md#b-extracting-169-website-thumbnails-from-the-canva-pdf).
   - Export matching landscape covers for `20`, `17`, `08`, `04`, and `24`. Pages 42, 44, 46, 48, and 50 currently repeat Ch. `02` artwork. Prepare artwork for `07` and `12` once the authors are confirmed.
4. Redeploy Sanity Studio (`studio/`) so the new **Penulis per Edisi** sidebar view appears on `studio.afaqtafsir.id`.
