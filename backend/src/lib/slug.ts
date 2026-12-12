import { randomBytes } from "node:crypto";

/** Converts free text into a lowercase, hyphenated URL slug. */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Appends a short random suffix so a generated slug never collides. */
export function uniqueSlug(base: string): string {
  const slug = slugify(base).slice(0, 60) || "employer";
  return `${slug}-${randomBytes(3).toString("hex")}`;
}
