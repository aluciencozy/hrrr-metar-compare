import type { SearchValues } from "@/types/weather";

export const AVIATION_WEATHER_METAR_ENDPOINT =
  "https://aviationweather.gov/api/data/metar";

export function buildAviationWeatherMetarUrl(
  values: Pick<SearchValues, "stationId">
) {
  const params = new URLSearchParams({
    ids: values.stationId,
    format: "json",
    taf: "false",
  });

  return `${AVIATION_WEATHER_METAR_ENDPOINT}?${params.toString()}`;
}
