import type { SearchValues } from "@/types/weather";
import { normalizeAviationWeatherMetars } from "@/lib/normalize";
import { searchSchema } from "@/lib/schemas";
import type { MetarRow } from "@/types/weather";

export const AVIATION_WEATHER_METAR_ENDPOINT =
  "https://aviationweather.gov/api/data/metar";

export function buildAviationWeatherMetarUrl(
  values: Pick<SearchValues, "stationId" | "date">
) {
  const endOfSelectedUtcDay = new Date(`${values.date}T23:59:59.000Z`);
  const params = new URLSearchParams({
    ids: values.stationId,
    format: "json",
    taf: "false",
    date: endOfSelectedUtcDay.toISOString(),
    hours: "26",
  });

  return `${AVIATION_WEATHER_METAR_ENDPOINT}?${params.toString()}`;
}

export function buildMetarsApiUrl(values: Pick<SearchValues, "stationId" | "date">) {
  const params = new URLSearchParams({
    stationId: values.stationId,
    date: values.date,
  });

  return `/api/metars?${params.toString()}`;
}

export async function fetchAviationWeatherMetars(
  values: Pick<SearchValues, "stationId" | "date">
): Promise<MetarRow[]> {
  const parsed = searchSchema.pick({ stationId: true, date: true }).parse(values);
  const response = await fetch(buildMetarsApiUrl(parsed));

  if (!response.ok) {
    throw new Error(`AviationWeather request failed with ${response.status}.`);
  }

  const payload: unknown = await response.json();
  return normalizeAviationWeatherMetars(payload, parsed.date);
}
