import { Card } from "@/components/ui";
import type { Vacancy } from "@/types";

export function VacancyOverview({ vacancy }: { vacancy: Vacancy }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
        {vacancy.category} · {vacancy.location}
      </p>
      <h1 className="mt-3 text-4xl">{vacancy.title}</h1>
      <p className="mt-3 text-secondary">{vacancy.description}</p>
      <Card className="mt-6">
        <h2 className="text-2xl">Accommodation</h2>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <p>
            Provided: <strong>{vacancy.accommodation.provided ? "Yes" : "No"}</strong>
          </p>
          <p>
            Sharing: <strong>{vacancy.accommodation.sharing}</strong>
          </p>
          <p>
            Cost:{" "}
            <strong>
              {vacancy.accommodation.cost}
              {vacancy.accommodation.deductionAmount
                ? ` (₦${vacancy.accommodation.deductionAmount.toLocaleString()})`
                : ""}
            </strong>
          </p>
          <p>
            Distance:{" "}
            <strong>
              {vacancy.accommodation.distance}
              {vacancy.accommodation.distanceKm ? ` · ${vacancy.accommodation.distanceKm} km` : ""}
            </strong>
          </p>
          <p>
            Meals: <strong>{vacancy.accommodation.meals ? "Included" : "Not included"}</strong>
          </p>
          <p>
            Utilities:{" "}
            <strong>{vacancy.accommodation.utilities ? "Included" : "Not included"}</strong>
          </p>
          <p>
            Transport:{" "}
            <strong>{vacancy.accommodation.transport ? "Available" : "Not included"}</strong>
          </p>
        </div>
      </Card>
    </div>
  );
}
