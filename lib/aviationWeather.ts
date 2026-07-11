import type { SearchValues, StationInfo } from "@/types/weather";
import { normalizeAviationWeatherMetars } from "@/lib/normalize";
import { searchSchema } from "@/lib/schemas";
import type { MetarRow } from "@/types/weather";

export const AVIATION_WEATHER_METAR_ENDPOINT =
  "https://aviationweather.gov/api/data/metar";
export const AVIATION_WEATHER_STATION_ENDPOINT =
  "https://aviationweather.gov/api/data/stationinfo";

type AviationWeatherStation = {
  icaoId?: unknown;
  id?: unknown;
  site?: unknown;
  lat?: unknown;
  lon?: unknown;
  state?: unknown;
  country?: unknown;
};

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function stringOrUndefined(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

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

export function buildAviationWeatherStationUrl(
  values: Pick<SearchValues, "stationId">
) {
  const params = new URLSearchParams({
    ids: values.stationId,
    format: "json",
  });

  return `${AVIATION_WEATHER_STATION_ENDPOINT}?${params.toString()}`;
}

export function buildStationApiUrl(values: Pick<SearchValues, "stationId">) {
  const params = new URLSearchParams({
    stationId: values.stationId,
  });

  return `/api/station?${params.toString()}`;
}

async function apiErrorMessage(response: Response, fallback: string) {
  const payload: unknown = await response.json().catch(() => undefined);

  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }

  return fallback;
}

export function normalizeAviationWeatherStation(payload: unknown): StationInfo {
  const rows = Array.isArray(payload) ? (payload as AviationWeatherStation[]) : [];
  const row = rows[0];

  if (!row) {
    throw new Error("No station metadata found for that ICAO station.");
  }

  const stationId = stringOrUndefined(row.icaoId) ?? stringOrUndefined(row.id);
  const latitude = numberOrUndefined(row.lat);
  const longitude = numberOrUndefined(row.lon);

  if (!stationId || latitude === undefined || longitude === undefined) {
    throw new Error("Station metadata did not include usable coordinates.");
  }

  return {
    stationId,
    name: stringOrUndefined(row.site),
    latitude,
    longitude,
    state: stringOrUndefined(row.state),
    country: stringOrUndefined(row.country),
  };
}

export async function fetchAviationWeatherMetars(
  values: Pick<SearchValues, "stationId" | "date">
): Promise<MetarRow[]> {
  const parsed = searchSchema.pick({ stationId: true, date: true }).parse(values);
  const response = await fetch(buildMetarsApiUrl(parsed));

  if (!response.ok) {
    throw new Error(
      await apiErrorMessage(
        response,
        `AviationWeather request failed with ${response.status}.`
      )
    );
  }

  const payload: unknown = await response.json();
  return normalizeAviationWeatherMetars(payload, parsed.date);
}

export async function fetchAviationWeatherStation(
  values: Pick<SearchValues, "stationId">
): Promise<StationInfo> {
  const parsed = searchSchema.pick({ stationId: true }).parse(values);
  const response = await fetch(buildStationApiUrl(parsed));

  if (!response.ok) {
    throw new Error(
      await apiErrorMessage(
        response,
        `Station lookup failed with ${response.status}.`
      )
    );
  }

  const payload: unknown = await response.json();
  return normalizeAviationWeatherStation(payload);
}
