import Link from "next/link";
import { Compass, MapPin } from "lucide-react";

// Nigeria's outline and city coordinates share this projection (Natural Earth, public domain).
const outline = `M70 207 L71 168 71 152 76 137 83 129 96 114 93 107 98 98 93 83 94 75
  95 53 103 43 106 29 113 24 141 21 166 30 176 40 189 40 201 34 232 47 245 46 261 36
  276 36 283 33 297 34 317 41 337 28 343 29 360 56 365 55 375 65 372 69 371 77 349 96
  343 112 339 124 333 130 328 147 315 157 311 169 305 179 302 189 285 197 270 187 261 188
  245 202 238 202 226 226 219 243 192 252 183 251 173 256 152 256 139 240 130 223 112 207 93 207Z`;

const pins = [
  { city: "Kano", x: 220, y: 67 },
  { city: "Abuja", x: 191, y: 139 },
  { city: "Lagos", x: 88, y: 201 },
];

export function CityAtlas() {
  return (
    <nav
      aria-label="Find jobs by city"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <MapPin aria-hidden="true" className="size-5 text-accent-text" /> Explore by city
        </h2>
        <span className="font-mono text-xs tracking-widest text-muted">NG</span>
      </div>
      <div className="relative aspect-[400/276] bg-accent text-accent-contrast">
        <svg aria-hidden="true" viewBox="0 0 400 276" className="absolute inset-0 size-full">
          <defs>
            <pattern id="atlas-grid" width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M0 18V0H18" fill="none" stroke="currentColor" opacity=".18" />
            </pattern>
            <pattern id="atlas-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M0 5L5 0" stroke="currentColor" opacity=".25" />
            </pattern>
          </defs>
          <rect width="400" height="276" fill="url(#atlas-grid)" />
          <path d={outline} fill="currentColor" opacity=".12" />
          <path d={outline} fill="url(#atlas-hatch)" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <Compass aria-hidden="true" className="absolute top-4 left-4 size-6" strokeWidth={1.3} />
        {pins.map(({ city, x, y }) => (
          <Link
            key={city}
            href={{ pathname: "/vacancies", query: { location: city } }}
            aria-label={`Find jobs in ${city}`}
            style={{ left: `${(x / 400) * 100}%`, top: `${(y / 276) * 100}%` }}
            className="group absolute flex min-h-11 -translate-x-2 -translate-y-1/2 items-center
              gap-1 rounded-sm focus-visible:outline-accent-contrast"
          >
            <span
              aria-hidden="true"
              className="size-4 rounded-full border-2 border-accent-contrast
              bg-accent ring-2 ring-accent"
            />
            <span
              className="rounded bg-accent-contrast px-2 py-1 text-sm font-semibold text-accent
              group-hover:underline group-focus-visible:underline"
            >
              {city}
            </span>
          </Link>
        ))}
      </div>
      <p className="border-t border-border px-5 py-3 text-base text-secondary">
        Select a city to see its vacancies.
      </p>
    </nav>
  );
}
