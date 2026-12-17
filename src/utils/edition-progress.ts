export function getEditionProgress(
	publishedCount: number,
	plannedCount: number | null | undefined,
) {
	const totalPlanned = Math.max(plannedCount ?? 0, publishedCount);
	const progressPct =
		totalPlanned > 0 ? Math.round((publishedCount / totalPlanned) * 100) : 0;

	return { totalPlanned, progressPct };
}
