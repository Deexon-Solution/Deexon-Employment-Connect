import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  db: z.literal("ok"),
});

export const unhealthyResponseSchema = z.object({
  status: z.literal("error"),
  db: z.literal("down"),
});
