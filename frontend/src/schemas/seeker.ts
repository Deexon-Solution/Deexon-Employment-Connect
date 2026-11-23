import { z } from "zod";
export { accommodationSchema } from "./data";
export const seekerProfileSchema = z.object({ fullName: z.string().min(2), phone: z.string().regex(/^(\+234|0)[789]\d{9}$/), location: z.string().min(2), needsAccommodation: z.boolean(), accommodationSharing: z.enum(["shared_ok", "private_only", "either"]), maxDistanceKind: z.enum(["on_site", "walking", "km"]), maxDistanceKm: z.number().nonnegative(), availableFrom: z.string(), education: z.string(), experience: z.string(), skills: z.array(z.string()), preferredCategories: z.array(z.string()) });
export const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().min(10).max(1000) });
