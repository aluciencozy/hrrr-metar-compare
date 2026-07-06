import type { ForecastRow, MetarRow } from "@/types/weather";

type OpenMeteoHourly = {
  time?: unknown[];
  temperature_2m?: unknown[];
  dew_point_2m?: unknown[];
  wind_speed_10m?: unknown[];
  wind_gusts_10m?: unknown[];
  wind_direction_10m?: unknown[];
  pressure_msl?: unknown[];
};

type OpenMeteoResponse = {
  hourly?: OpenMeteoHourly;
};

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function utcIsoFromOpenMeteoTime(value: unknown) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  return new Date(`${value.endsWith("Z") ? value : `${value}Z`}`).toISOString();
}

export function normalizeOpenMeteoForecast(payload: unknown): ForecastRow[] {
  const hourly = (payload as OpenMeteoResponse).hourly;

  if (!hourly || !Array.isArray(hourly.time)) {
    return [];
  }

  return hourly.time.flatMap((timeValue, index) => {
    const timeUtc = utcIsoFromOpenMeteoTime(timeValue);

    if (!timeUtc) {
      return [];
    }

    return [
      {
        source: "open-meteo",
        model: "gfs-hrrr",
        timeUtc,
        temperatureC: numberOrUndefined(hourly.temperature_2m?.[index]),
        dewPointC: numberOrUndefined(hourly.dew_point_2m?.[index]),
        windSpeedKt: numberOrUndefined(hourly.wind_speed_10m?.[index]),
        windGustKt: numberOrUndefined(hourly.wind_gusts_10m?.[index]),
        windDirectionDeg: numberOrUndefined(hourly.wind_direction_10m?.[index]),
        pressureHpa: numberOrUndefined(hourly.pressure_msl?.[index]),
        raw: payload,
      },
    ];
  });
}

export function normalizeForecastRows(rows: ForecastRow[]) {
  return rows;
}

export function normalizeMetarRows(rows: MetarRow[]) {
  return rows;
}
