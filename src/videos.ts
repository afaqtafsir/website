interface VideoItem {
	id: string;
	youtubeId: string;
	title: string;
	speaker: string;
	moderator: string;
	category: string;
	description: string;
	duration: string;
	date: string;
	featured: boolean;
}

export const videos: readonly VideoItem[] = [
	{
		id: "pemerkosaan-dalam-pernikahan-persetujuan",
		youtubeId: "gBDRoNfvOTo",
		title:
			"Pemerkosaan dalam Pernikahan: Apakah Pernikahan Menghapus Persetujuan?",
		speaker: "Putri Arofah & Nirmala Sari",
		moderator: "Fahmia Nuha Tsabita",
		category: "Perempuan & Keadilan",
		description:
			"Mengupas fenomena marital rape dari perspektif etika relasi Qur'ani, tinjauan UU PKDRT No. 23/2004, serta dekonstruksi stigma sosial atas penafsiran hadits pemenuhan hak suami-istri.",
		duration: "23 mnt",
		date: "11 September 2026",
		featured: true,
	},
	{
		id: "sunat-perempuan-syariat-atau-kekerasan",
		youtubeId: "qiqchvF3MoI",
		title: "Sunat Perempuan: Syariat atau Kekerasan Berbalut Tradisi?",
		speaker: "Fadia Alaniah, S.S.I. & Shafira Munawaroh Dahlan, S.Ag.",
		moderator: "Ummi Hasanah, S.Hum.",
		category: "Fikih & Kesehatan",
		description:
			"Menelaah diskursus sunat perempuan (khifad / FGM) dari klasifikasi medis WHO dan Kemenkes RI, dinamika ijtihad empat mazhab, hingga perspektif Maqashid Syariah dan fatwa KUPI.",
		duration: "24 mnt",
		date: "9 Juni 2026",
		featured: false,
	},
	{
		id: "perempuan-sebagai-subjek-utuh-tradisi-intelektual",
		youtubeId: "r77i68-Hxf8",
		title:
			"Perempuan sebagai Subjek Utuh: Tradisi Intelektual dan Kehidupan Sosial dalam Islam",
		speaker: "Aqilatuz Zakiyah, S.Ag. & Syifaul Alami, S.S.I.",
		moderator: "Tiara Nur Mulyawati, S.Hum.",
		category: "Epistemologi & Sejarah",
		description:
			"Mendekonstruksi mitos domestikasi dan subordinasi perempuan dengan menelusuri genealogi keilmuan Islam, ketajaman kritis Sayyidah Aisyah r.a., hingga peran mufasir perempuan kontemporer.",
		duration: "16 mnt",
		date: "29 Mei 2026",
		featured: false,
	},
];

export const featuredVideo =
	videos.find((video) => video.featured) ?? videos[0];
