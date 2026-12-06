import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

export type MufassirSummitEntry = CollectionEntry<"mufassirSummit2026">;

export function isEntryPublished(
	publishedAt: Date,
	now: Date = new Date(),
): boolean {
	return publishedAt.getTime() <= now.getTime();
}

export async function getMufassirSummitEntries(
	now: Date = new Date(),
): Promise<{
	all: MufassirSummitEntry[];
	published: MufassirSummitEntry[];
	upcoming: MufassirSummitEntry[];
}> {
	const entries = await getCollection("mufassirSummit2026");

	const published = entries
		.filter((entry) => isEntryPublished(entry.data.publishedAt, now))
		.sort(
			(a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
		);

	const upcoming = entries
		.filter((entry) => !isEntryPublished(entry.data.publishedAt, now))
		.sort(
			(a, b) => a.data.publishedAt.getTime() - b.data.publishedAt.getTime(),
		);

	return {
		all: [...published, ...upcoming],
		published,
		upcoming,
	};
}

/**
 * Computes an edge cache TTL that expires right when the next scheduled
 * article unlocks, so 2-per-day drip releases appear on time without redeploys.
 */
export function computeEditionCacheMaxAge(
	upcomingEntries: MufassirSummitEntry[],
	now: Date = new Date(),
): number {
	const defaultMaxAge = 3600;
	const minMaxAge = 60;

	if (upcomingEntries.length === 0) return defaultMaxAge;

	const nextUnlockMs = upcomingEntries[0].data.publishedAt.getTime();
	const secondsUntilUnlock = Math.floor((nextUnlockMs - now.getTime()) / 1000);

	if (secondsUntilUnlock <= minMaxAge) return minMaxAge;
	return Math.min(defaultMaxAge, secondsUntilUnlock);
}

export function formatIndonesianDate(date: Date): string {
	return date.toLocaleDateString("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "Asia/Jakarta",
	});
}

export function formatScheduleLabel(date: Date): string {
	const datePart = date.toLocaleDateString("id-ID", {
		weekday: "short",
		day: "numeric",
		month: "short",
		timeZone: "Asia/Jakarta",
	});
	const timePart = date.toLocaleTimeString("id-ID", {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
		timeZone: "Asia/Jakarta",
	});
	return `${datePart} • ${timePart} WIB`;
}
