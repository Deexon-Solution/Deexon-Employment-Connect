export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

const rawAreas = process.env.NEXT_PUBLIC_API_AREAS ?? "";
const API_AREAS = new Set(
  rawAreas
    .split(",")
    .map((area) => area.trim())
    .filter(Boolean),
);

/**
 * Returns true when the given area should use the real API instead of mocks.
 *
 * When NEXT_PUBLIC_USE_MOCKS is false, all areas use the API. When mocks are
 * on, only areas listed in NEXT_PUBLIC_API_AREAS use the API. With no areas
 * listed the app behaves exactly as before (full mock mode).
 */
export function apiFor(area: string): boolean {
  if (!USE_MOCKS) return true;
  return API_AREAS.has(area);
}
