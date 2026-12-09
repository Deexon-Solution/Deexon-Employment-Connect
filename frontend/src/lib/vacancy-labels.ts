import { DAY_MS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Accommodation, VacancyStatus } from "@/types";

export type ClosingTone = "closed" | "soon" | "normal";

/**
 * Return the accommodation tag shown on a job card.
 */
export function stayTag(accommodation: Accommodation) {
  if (!accommodation.provided) {
    return "NO ROOM";
  }
  return accommodation.sharing === "shared" ? "ROOM INCLUDED" : "PRIVATE ROOM";
}

/**
 * Convert accommodation codes into readable detail rows.
 */
export function accommodationRows(accommodation: Accommodation) {
  if (!accommodation.provided) {
    return [];
  }

  const cost =
    accommodation.cost === "free"
      ? "Free"
      : accommodation.deductionAmount === undefined
        ? "Deducted from pay"
        : `₦${accommodation.deductionAmount.toLocaleString("en-NG")} deducted each month`;
  const distance =
    accommodation.distance === "on_site"
      ? "On site"
      : accommodation.distance === "walking"
        ? "Walking distance"
        : accommodation.distanceKm === undefined
          ? "Distance not specified"
          : `${accommodation.distanceKm} km away`;

  return [
    { label: "Room", value: accommodation.sharing === "shared" ? "Shared room" : "Private room" },
    { label: "Cost", value: cost },
    { label: "Distance to work", value: distance },
    { label: "Meals", value: accommodation.meals ? "Included" : "Not included" },
    { label: "Utilities", value: accommodation.utilities ? "Included" : "Not included" },
    { label: "Transport", value: accommodation.transport ? "Included" : "Not included" },
  ];
}

/**
 * Return a relative label for recent posting dates, otherwise a short calendar date.
 */
export function postedLabel(postedDate: string, now: Date) {
  const postedTime = new Date(postedDate).getTime();
  if (!Number.isFinite(postedTime)) {
    return formatDate(postedDate);
  }

  const days = Math.floor((now.getTime() - postedTime) / DAY_MS);
  if (days <= 0) {
    return "TODAY";
  }
  if (days === 1) {
    return "YESTERDAY";
  }
  if (days < 7) {
    return `${days} DAYS AGO`;
  }
  return formatDate(postedDate);
}

/**
 * Return the closing label and tone used by cards and vacancy actions.
 */
export function closingLabel(
  closingDate: string,
  status: VacancyStatus,
  now: Date,
): { text: string; tone: ClosingTone } {
  const closingTime = new Date(closingDate).getTime();
  if (status === "CLOSED" || (Number.isFinite(closingTime) && closingTime <= now.getTime())) {
    return { text: "CLOSED", tone: "closed" };
  }

  if (Number.isFinite(closingTime)) {
    const days = Math.ceil((closingTime - now.getTime()) / DAY_MS);
    if (days <= 0) {
      return { text: "CLOSES TODAY", tone: "soon" };
    }
    if (days === 1) {
      return { text: "CLOSES TOMORROW", tone: "soon" };
    }
    return { text: `CLOSES IN ${days} DAYS`, tone: days <= 7 ? "soon" : "normal" };
  }

  return { text: `CLOSES ${formatDate(closingDate)}`, tone: "normal" };
}
