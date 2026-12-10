import { z } from "zod";

export const dateValue = (error: string) =>
  z.union([z.iso.date(), z.iso.datetime({ offset: true })], { error });

const nigeriaCalendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos" });

export function nigeriaDate(value = new Date()) {
  return nigeriaCalendar.format(value);
}

export function upcomingDate(error: string) {
  return z.iso.date({ error }).refine((value) => value >= nigeriaDate(), {
    error: "Choose today or a later date.",
  });
}
