import type { MetadataRoute } from "next";
import { listVacancies } from "@/services/seeker";
import { siteUrl } from "@/lib/site";

const staticRoutes: MetadataRoute.Sitemap = [
  { url: siteUrl, changeFrequency: "daily", priority: 1 },
  { url: `${siteUrl}/vacancies`, changeFrequency: "daily", priority: 0.9 },
  { url: `${siteUrl}/safety`, changeFrequency: "monthly", priority: 0.6 },
  { url: `${siteUrl}/help`, changeFrequency: "monthly", priority: 0.6 },
  { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${siteUrl}/employer`, changeFrequency: "monthly", priority: 0.5 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const vacancies = await listVacancies();
  const vacancyRoutes: MetadataRoute.Sitemap = vacancies.map((vacancy) => ({
    url: `${siteUrl}/vacancies/${vacancy.slug}`,
    lastModified: new Date(vacancy.postedDate),
    changeFrequency: "weekly",
    priority: 0.8,
  }));
  return [...staticRoutes, ...vacancyRoutes];
}
