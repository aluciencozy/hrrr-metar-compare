import { z } from "zod";

const requiredNumber = (min: number, max: number) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim().length === 0
        ? undefined
        : value,
    z.coerce.number().min(min).max(max)
  );

export const searchSchema = z.object({
  stationId: z
    .string()
    .trim()
    .regex(/^[A-Z]{4}$/i, "Use a four-letter ICAO station code.")
    .transform((value) => value.toUpperCase()),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
  forecastLeadDays: z.coerce.number().int().min(0).max(7),
  model: z.enum([
    "ecmwf_ifs025",
    "gfs_global",
    "icon_global",
    "ncep_nam_conus",
  ]),
});

export const coordinateSchema = z.object({
  latitude: requiredNumber(-90, 90),
  longitude: requiredNumber(-180, 180),
});

export type SearchSchema = z.infer<typeof searchSchema>;
