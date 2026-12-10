const LOCALE = "en-NG";
const TIME_ZONE = "Africa/Lagos";

export type DateInput = string | number | Date | null | undefined;

const defaultDateOptions: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
};

function toDate(value: DateInput) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value: DateInput,
  options: Intl.DateTimeFormatOptions = defaultDateOptions,
) {
  const date = toDate(value);
  if (!date) {
    return "—";
  }
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TIME_ZONE,
    ...options,
  }).format(date);
}

export function formatDateTime(value: DateInput) {
  return formatDate(value, {
    ...defaultDateOptions,
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatRelativeDays(days: number) {
  if (days <= 0) {
    return "today";
  }
  if (days === 1) {
    return "tomorrow";
  }
  return `in ${days} days`;
}

export function formatReviewCount(reviewCount: number): string | null {
  if (reviewCount === 0) {
    return null;
  }
  return `${reviewCount} review${reviewCount === 1 ? "" : "s"}`;
}
