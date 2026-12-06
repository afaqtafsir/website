export interface EditionPart {
	number: number;
	shortLabel: string;
	fullTitle: string;
	description: string;
}

export interface EditionContributor {
	name: string;
	affiliation: string;
}

export const MUFASSIR_SUMMIT_2026_META = {
	slug: "mufassir-summit-2026",
	basePath: "/edisi/mufassir-summit-2026",
	badge: "Edisi Khusus • Kolaborasi Resmi",
	title: "Mufassir Summit 2026",
	themeQuote:
		"Tafsir Ekoteologi: Kontribusi Mahasiswa Tafsir Indonesia Menjawab Krisis Lingkungan.",
	anthologyTitle: "Ayat-Ayat Untuk Bumi: Membaca Krisis Ekologi Melalui Al-Quran",
	collaborationLabel: "Afaq Tafsir × HMPS IAT UIN Jakarta",
	partnerName: "HMPS Ilmu Al-Qur'an dan Tafsir UIN Syarif Hidayatullah Jakarta",
	partnerShortName: "HMPS IAT UIN Jakarta",
	scheduleLabel: "7–19 Desember 2026",
	cadenceLabel: "2 Tulisan per Hari",
	plannedTotalArticles: 25,
	campusCount: 6,
	description:
		"Melalui kolaborasi ini, berbagai tulisan mahasiswa Ilmu Al-Qur'an dan Tafsir akan dihadirkan sebagai ruang refleksi dan diskusi mengenai hubungan manusia, alam, dan pesan-pesan Al-Qur'an.",
	colophon:
		"Tulisan ini terbit sebagai bagian dari Edisi Khusus Mufassir Summit 2026 di Afaq Tafsir — kolaborasi resmi bersama HMPS Ilmu Al-Qur'an dan Tafsir UIN Syarif Hidayatullah Jakarta serta kontributor mahasiswa dan alumni dari 6 perguruan tinggi Islam di Indonesia.",
	editors: [
		"M. Fauzan Almurtadho",
		"M. Luthfi Al-Hakim",
		"Aulia Rahmah",
	] as const,
	parts: [
		{
			number: 1,
			shortLabel: "Fondasi & Paradigma",
			fullTitle:
				"Bagian 1: Fondasi Ekoteologi dan Paradigma Relasi Manusia dengan Alam",
			description:
				"Menelusuri dasar teologis relasi manusia dan alam dalam Al-Qur'an: khalifah, fasad, mizan, dan kritik atas antroposentrisme.",
		},
		{
			number: 2,
			shortLabel: "Pendidikan & Budaya",
			fullTitle:
				"Bagian 2: Agama, Pendidikan, Budaya, dan Transformasi Kesadaran Ekologis",
			description:
				"Membaca peran kampus hijau, sastra, film dokumenter, manajemen energi, dan ruang digital dalam menumbuhkan kesadaran ekologis.",
		},
		{
			number: 3,
			shortLabel: "Kearifan Lokal & Tata Kelola",
			fullTitle:
				"Bagian 3: Kearifan Lokal, Tata Kelola, dan Keberlanjutan Lingkungan",
			description:
				"Menghubungkan tradisi lokal Nusantara, maqashid syariah, ruang kota, serta konservasi air dan pangan dengan etika Qur'ani.",
		},
		{
			number: 4,
			shortLabel: "Etika Sehari-hari",
			fullTitle:
				"Bagian 4: Krisis Ekologi Kontemporer dan Etika Kehidupan Sehari-hari",
			description:
				"Menguji nilai Qur'ani pada krisis iklim, pencemaran laut, sampah plastik, dan kebiasaan konsumsi harian termasuk larangan israf.",
		},
	] satisfies EditionPart[],
	contributors: [
		{
			name: "Muhammad Fitrah Khairunnas",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Yopi Gustian Abdillah",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Sonia Mala Hayati",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Deshinta Ariyanti",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Moh. Amir Faizal Firdaus",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "M. Fauzan Almurtadho",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Nur Aulia Saffanatul Husna",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Jamil Burhanuddin",
			affiliation: "UIN Raden Mas Said Surakarta",
		},
		{
			name: "Ahsanurrijal Mafaza",
			affiliation: "UIN Raden Mas Said Surakarta",
		},
		{
			name: "Karvina Sukma",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Nasywa Fadila Hanifa",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Khoirotul A'yun",
			affiliation: "STKQ Al-Hikam Depok",
		},
		{
			name: "Arifa Nuril Kaunaini",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Winda Nadia Putri Noer Latief",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Lathifah Khairunnisa",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Imam Tabroni",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Nurul Fahdilah",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Feliza Melodia Nur Kusumah",
			affiliation: "UIN Sultan Maulana Hasanuddin Banten",
		},
		{
			name: "Imtiyaz Zahirah",
			affiliation: "Institut Ilmu Al-Qur'an (IIQ) Jakarta",
		},
		{
			name: "Imam Nurhidayat",
			affiliation: "STKQ Al-Hikam Depok",
		},
		{
			name: "Aida Samrotul Puadah, S.Ag.",
			affiliation: "Yayasan Muzdatul Falah",
		},
		{
			name: "Khansa Mujahidah Syafaruddin",
			affiliation: "Universitas Ibn Khaldun Bogor",
		},
		{
			name: "Syifa Aulia",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
		{
			name: "Siti Al-Ayna Mardhiyah",
			affiliation: "Universitas Ibn Khaldun Bogor",
		},
		{
			name: "Dinda Zahrotul Wafdah",
			affiliation: "UIN Syarif Hidayatullah Jakarta",
		},
	] satisfies EditionContributor[],
} as const;
