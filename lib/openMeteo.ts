import type { SearchValues } from "@/types/weather";

export const OPEN_METEO_FORECAST_ENDPOINT =
  "https://api.open-meteo.com/v1/forecast";

export function buildOpenMeteoUrl(values: Pick<SearchValues, "latitude" | "longitude">) {
  const params = new URLSearchParams({
    latitude: String(values.latitude),
    longitude: String(values.longitude),
    hourly:
      "temperature_2m,dew_point_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl",
    temperature_unit: "celsius",
    wind_speed_unit: "kn",
    timezone: "UTC",
  });

  return `${OPEN_METEO_FORECAST_ENDPOINT}?${params.toString()}`;
}
