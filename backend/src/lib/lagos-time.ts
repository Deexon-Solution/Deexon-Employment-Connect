/** Lagos is UTC+1 all year (Nigeria has no daylight saving). */
const LAGOS_OFFSET = "+01:00";
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

/**
 * Turns a Lagos calendar date (`YYYY-MM-DD`, or the date part of a timestamp) and a Lagos clock
 * time (`HH:mm`) into the exact moment, so 10:00 in Lagos is stored as 09:00 UTC.
 */
export function lagosMoment(date: string, time: string): Date {
  return new Date(`${date.slice(0, 10)}T${time.slice(0, 5)}:00${LAGOS_OFFSET}`);
}

/** Splits a moment into the Lagos calendar date (`YYYY-MM-DD`) and clock time (`HH:mm`). */
export function lagosParts(moment: Date): { date: string; time: string } {
  const lagos = new Date(moment.getTime() + LAGOS_OFFSET_MS).toISOString();
  return { date: lagos.slice(0, 10), time: lagos.slice(11, 16) };
}
