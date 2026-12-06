export interface BlogSiteIdentitySettings {
	title?: string | null;
	tagline?: string | null;
	siteTitle?: string | null;
	siteTagline?: string | null;
	siteSubtagline?: string | null;
}

const DEFAULT_SITE_TITLE = "Afaq Tafsir";
const DEFAULT_SITE_TAGLINE = "Membaca Al-Qur'an, Melihat Lebih Luas";
const DEFAULT_SITE_SUBTAGLINE = "Jurnal & Pemikiran Qur'ani";

export function resolveBlogSiteIdentity(
	settings?: BlogSiteIdentitySettings | null,
) {
	return {
		siteTitle: settings?.siteTitle || settings?.title || DEFAULT_SITE_TITLE,
		siteTagline:
			settings?.siteTagline || settings?.tagline || DEFAULT_SITE_TAGLINE,
		siteSubtagline: settings?.siteSubtagline || DEFAULT_SITE_SUBTAGLINE,
	};
}
