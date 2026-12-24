export function getEditionProgress(
	editionId: string,
	publishedCount: number,
	plannedCount: number | null | undefined,
) {
	// The Summit series closed below its target after the publication deadline.
	if (editionId === "edition-mufassir-summit-2026") {
		return null;
	}

	const totalPlanned = Math.max(plannedCount ?? 0, publishedCount);
	const progressPct =
		totalPlanned > 0 ? Math.round((publishedCount / totalPlanned) * 100) : 0;

	return { totalPlanned, progressPct };
}
