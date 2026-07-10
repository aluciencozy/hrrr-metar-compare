import type { ForecastModelId, ForecastRow, MetarRow } from "@/types/weather";
import { roundTo } from "@/lib/units";

type OpenMeteoHourly = {
  time?: unknown[];
  [key: string]: unknown[] | undefined;
};

type OpenMeteoResponse = {
  hourly?: OpenMeteoHourly;
};

type AviationWeatherMetar = {
  icaoId?: unknown;
  obsTime?: unknown;
  reportTime?: unknown;
  temp?: unknown;
  dewp?: unknown;
  wdir?: unknown;
  wspd?: unknown;
  wgst?: unknown;
  altim?: unknown;
  visib?: unknown;
  rawOb?: unknown;
};

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function stringOrUndefined(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function utcIsoFromOpenMeteoTime(value: unknown) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  return new Date(`${value.endsWith("Z") ? value : `${value}Z`}`).toISOString();
}

function hourlyValue(
  hourly: OpenMeteoHourly,
  baseName: string,
  forecastLeadDays: number,
  index: number
) {
  return (
    hourly[`${baseName}_previous_day${forecastLeadDays}`]?.[index] ??
    hourly[baseName]?.[index]
  );
}

export function normalizeOpenMeteoForecast(
  payload: unknown,
  forecastLeadDays = 0,
  model: ForecastModelId = "ncep_gfs_global"
): ForecastRow[] {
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
        model,
        timeUtc,
        forecastLeadDays,
        temperatureC: numberOrUndefined(
          hourlyValue(hourly, "temperature_2m", forecastLeadDays, index)
        ),
        dewPointC: numberOrUndefined(
          hourlyValue(hourly, "dew_point_2m", forecastLeadDays, index)
        ),
        windSpeedKt: numberOrUndefined(
          hourlyValue(hourly, "wind_speed_10m", forecastLeadDays, index)
        ),
        windGustKt: numberOrUndefined(
          hourlyValue(hourly, "wind_gusts_10m", forecastLeadDays, index)
        ),
        windDirectionDeg: numberOrUndefined(
          hourlyValue(hourly, "wind_direction_10m", forecastLeadDays, index)
        ),
        pressureHpa: numberOrUndefined(
          hourlyValue(hourly, "pressure_msl", forecastLeadDays, index)
        ),
        precipitationMm: numberOrUndefined(
          hourlyValue(hourly, "precipitation", forecastLeadDays, index)
        ),
        raw: payload,
      },
    ];
  });
}

function utcIsoFromAviationWeatherTime(row: AviationWeatherMetar) {
  if (typeof row.obsTime === "number" && Number.isFinite(row.obsTime)) {
    return new Date(row.obsTime * 1000).toISOString();
  }

  if (typeof row.reportTime === "string" && row.reportTime.trim().length > 0) {
    return new Date(row.reportTime).toISOString();
  }

  return undefined;
}

function visibilitySmOrUndefined(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const parsed = Number.parseFloat(value.replace("+", ""));
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function normalizeAviationWeatherMetars(
  payload: unknown,
  selectedDate?: string
): MetarRow[] {
  const rows = Array.isArray(payload) ? (payload as AviationWeatherMetar[]) : [];

  return rows
    .flatMap<MetarRow>((row) => {
      const stationId = stringOrUndefined(row.icaoId);
      const observationTimeUtc = utcIsoFromAviationWeatherTime(row);

      if (!stationId || !observationTimeUtc) {
        return [];
      }

      return [
        {
          source: "aviationweather",
          stationId,
          observationTimeUtc,
          rawText: stringOrUndefined(row.rawOb),
          temperatureC: numberOrUndefined(row.temp),
          dewPointC: numberOrUndefined(row.dewp),
          windSpeedKt: numberOrUndefined(row.wspd),
          windGustKt: numberOrUndefined(row.wgst),
          windDirectionDeg: numberOrUndefined(row.wdir),
          pressureHpa: numberOrUndefined(row.altim),
          visibilitySm: visibilitySmOrUndefined(row.visib),
          raw: row,
        },
      ];
    })
    .filter((row) =>
      selectedDate ? row.observationTimeUtc.slice(0, 10) === selectedDate : true
    )
    .sort((left, right) =>
      left.observationTimeUtc.localeCompare(right.observationTimeUtc)
    )
    .map((row) => ({
      ...row,
      pressureHpa:
        row.pressureHpa === undefined ? undefined : roundTo(row.pressureHpa),
    }));
}

export function normalizeForecastRows(rows: ForecastRow[]) {
  return rows;
}

export function normalizeMetarRows(rows: MetarRow[]) {
  return rows;
}
