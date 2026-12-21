/**
 * Whether the site runs on built-in demo data instead of the API. "true" or "false" in
 * NEXT_PUBLIC_USE_MOCKS decides; when it is not set, production builds use the real API so a
 * missing setting can never put demo data (and the demo sign-in hint) on the live site.
 */
const mockSetting = process.env.NEXT_PUBLIC_USE_MOCKS;
export const USE_MOCKS =
  mockSetting === undefined ? process.env.NODE_ENV !== "production" : mockSetting !== "false";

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
