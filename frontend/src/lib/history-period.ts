/** Writes a YYYY-MM month as "Oct 2018", or an empty string. */
export function formatMonth(value: string): string {
  if (!/^\d{4}-\d{2}$/.test(value)) {
    return "";
  }
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NG", { month: "short", year: "numeric" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

/**
 * Writes the period of an entry, such as "Oct 2018 – Sept 2022" or "Oct 2018 – Present".
 * Returns an empty string when the entry has no dates.
 */
export function formatPeriod(entry: { startMonth: string; endMonth: string; isCurrent: boolean }) {
  const start = formatMonth(entry.startMonth);
  const end = entry.isCurrent ? "Present" : formatMonth(entry.endMonth);
  if (start && end) {
    return `${start} – ${end}`;
  }
  return start ? `From ${start}` : entry.isCurrent ? "Current" : end;
}

/** Puts the most recent entries first; undated entries go last. */
export function newestFirst<T extends { startMonth: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => (b.startMonth || "0").localeCompare(a.startMonth || "0"));
}
