import Link from "next/link";
import {
  type LucideIcon,
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  HeartPulse,
  Settings2,
  Store,
} from "lucide-react";
import { JOB_CATEGORIES } from "@/lib/job-filters";

const icons: Record<string, LucideIcon> = {
  Technology: Code2,
  Operations: Settings2,
  Healthcare: HeartPulse,
  Sales: Store,
  Education: GraduationCap,
};

export function JobDirectory() {
  return (
    <section aria-labelledby="fields-title" className="border-y border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <h2 id="fields-title" className="text-[clamp(1.375rem,3vw,1.75rem)] font-bold">
          Browse by field
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {JOB_CATEGORIES.map((category) => {
            const Icon = icons[category] ?? BriefcaseBusiness;
            return (
              <li key={category}>
                <Link
                  href={{ pathname: "/vacancies", query: { category } }}
                  className="flex items-center gap-3 rounded-xl border border-border p-4
                    hover:border-accent-text hover:bg-accent-soft lg:flex-wrap"
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-accent-text" />
                  <span className="font-semibold">{category}</span>
                  <ArrowUpRight aria-hidden="true" className="ml-auto size-4 text-secondary" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
