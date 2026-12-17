const publicationDateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Asia/Jakarta",
});

export function getPublicationDate(value: Date | string | null | undefined) {
	if (!value) return null;

	const date = typeof value === "string" ? new Date(value) : value;
	if (Number.isNaN(date.getTime())) return null;

	return {
		label: publicationDateFormatter.format(date),
		datetime: date.toISOString(),
	};
}
