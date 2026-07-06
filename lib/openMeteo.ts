import { normalizeOpenMeteoForecast } from "@/lib/normalize";
import { searchSchema } from "@/lib/schemas";
import type { ForecastRow, SearchValues } from "@/types/weather";

export const OPEN_METEO_FORECAST_ENDPOINT =
  "https://api.open-meteo.com/v1/forecast";

type OpenMeteoSearchValues = Pick<
  SearchValues,
  "latitude" | "longitude" | "date"
>;

export function buildOpenMeteoUrl(values: OpenMeteoSearchValues) {
  const params = new URLSearchParams({
    latitude: String(values.latitude),
    longitude: String(values.longitude),
    start_date: values.date,
    end_date: values.date,
    hourly:
      "temperature_2m,dew_point_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl",
    temperature_unit: "celsius",
    wind_speed_unit: "kn",
    timezone: "UTC",
  });

  return `${OPEN_METEO_FORECAST_ENDPOINT}?${params.toString()}`;
}

export async function fetchOpenMeteoForecast(
  values: OpenMeteoSearchValues
): Promise<ForecastRow[]> {
  const parsed = searchSchema
    .pick({ latitude: true, longitude: true, date: true })
    .parse(values);
  const response = await fetch(buildOpenMeteoUrl(parsed));

  if (!response.ok) {
    throw new Error(`Open-Meteo request failed with ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const rows = normalizeOpenMeteoForecast(payload);

  if (rows.length === 0) {
    throw new Error("Open-Meteo returned no hourly forecast rows.");
  }

  return rows;
}
