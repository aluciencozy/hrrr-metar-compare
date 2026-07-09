import { normalizeOpenMeteoForecast } from "@/lib/normalize";
import { coordinateSchema, searchSchema } from "@/lib/schemas";
import type {
  ForecastModelId,
  ForecastRow,
  SearchValues,
} from "@/types/weather";

export const OPEN_METEO_PREVIOUS_RUNS_ENDPOINT =
  "https://previous-runs-api.open-meteo.com/v1/forecast";

type OpenMeteoSearchValues = Pick<
  SearchValues,
  "date" | "forecastLeadDays"
> & {
  latitude: number;
  longitude: number;
  model: ForecastModelId;
};

export function buildOpenMeteoUrl(values: OpenMeteoSearchValues) {
  const suffix = `_previous_day${values.forecastLeadDays}`;
  const params = new URLSearchParams({
    latitude: String(values.latitude),
    longitude: String(values.longitude),
    start_date: values.date,
    end_date: values.date,
    hourly:
      [
        `temperature_2m${suffix}`,
        `dew_point_2m${suffix}`,
        `wind_speed_10m${suffix}`,
        `wind_gusts_10m${suffix}`,
        `wind_direction_10m${suffix}`,
        `pressure_msl${suffix}`,
        `precipitation${suffix}`,
      ].join(","),
    models: values.model,
    temperature_unit: "celsius",
    wind_speed_unit: "kn",
    timezone: "UTC",
  });

  return `${OPEN_METEO_PREVIOUS_RUNS_ENDPOINT}?${params.toString()}`;
}

export async function fetchOpenMeteoForecast(
  values: OpenMeteoSearchValues
): Promise<ForecastRow[]> {
  const parsedSearch = searchSchema
    .pick({ date: true, forecastLeadDays: true })
    .parse(values);
  const parsedCoordinates = coordinateSchema.parse(values);
  const parsed = {
    ...parsedSearch,
    ...parsedCoordinates,
    model: values.model,
  };
  const response = await fetch(buildOpenMeteoUrl(parsed));

  if (!response.ok) {
    throw new Error(`Open-Meteo request failed with ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const rows = normalizeOpenMeteoForecast(
    payload,
    parsed.forecastLeadDays,
    parsed.model
  );

  const hasWeatherValues = rows.some((row) =>
    [
      row.temperatureC,
      row.dewPointC,
      row.windSpeedKt,
      row.windGustKt,
      row.windDirectionDeg,
      row.pressureHpa,
      row.precipitationMm,
    ].some((value) => value !== undefined)
  );

  if (rows.length === 0 || !hasWeatherValues) {
    throw new Error(
      "This model has no forecast data for the selected location, date, or lead time."
    );
  }

  return rows;
}
