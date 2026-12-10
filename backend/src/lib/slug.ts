import { randomBytes } from "node:crypto";

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function uniqueSlug(base: string): string {
  const slug = slugify(base).slice(0, 60) || "employer";
  return `${slug}-${randomBytes(3).toString("hex")}`;
}
