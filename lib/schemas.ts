import { z } from "zod";

export const searchSchema = z.object({
  stationId: z
    .string()
    .trim()
    .regex(/^[A-Z]{4}$/i, "Use a four-letter ICAO station code.")
    .transform((value) => value.toUpperCase()),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
});

export type SearchSchema = z.infer<typeof searchSchema>;
