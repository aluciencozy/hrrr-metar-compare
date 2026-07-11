import type { ForecastModelId } from "@/lib/models";

export type { ForecastModelId } from "@/lib/models";

export type ForecastRow = {
  source: "open-meteo";
  model: ForecastModelId;
  timeUtc: string;
  forecastLeadDays: number;
  temperatureC?: number;
  dewPointC?: number;
  windSpeedKt?: number;
  windGustKt?: number;
  windDirectionDeg?: number;
  pressureHpa?: number;
  precipitationMm?: number;
  visibilityM?: number;
  raw: unknown;
};

export type MetarRow = {
  source: "aviationweather";
  stationId: string;
  observationTimeUtc: string;
  rawText?: string;
  temperatureC?: number;
  dewPointC?: number;
  windSpeedKt?: number;
  windGustKt?: number;
  windDirectionDeg?: number;
  altimeterInHg?: number;
  pressureHpa?: number;
  visibilitySm?: number;
  raw: unknown;
};

export type ComparisonErrors = {
  temperatureC?: number;
  dewPointC?: number;
  windSpeedKt?: number;
  windGustKt?: number;
  windDirectionDeg?: number;
  pressureHpa?: number;
  visibilitySm?: number;
};

export type ComparisonRow = {
  stationId: string;
  observationTimeUtc: string;
  forecastTimeUtc: string;
  timeDeltaMinutes: number;
  forecast: ForecastRow;
  observation: MetarRow;
  errors: ComparisonErrors;
};

export type ErrorMetric = {
  count: number;
  meanAbsoluteError: number;
  maxAbsoluteError: number;
};

export type ErrorSummary = Partial<Record<keyof ComparisonErrors, ErrorMetric>>;

export type ModelRanking = {
  model: ForecastModelId;
  score: number;
  matchedObservations: number;
  metricsCompared: number;
  summary: ErrorSummary;
};

export type DisplayTimeZone = "local" | "UTC";

export type WeatherMetric =
  | "temperatureC"
  | "dewPointC"
  | "windSpeedKt"
  | "windGustKt"
  | "windDirectionDeg"
  | "pressureHpa";

export type ResultsTab = "overview" | "trends" | "hourly" | "raw";

export type StationInfo = {
  stationId: string;
  name?: string;
  latitude: number;
  longitude: number;
  state?: string;
  country?: string;
};

export type SearchValues = {
  stationId: string;
  date: string;
  forecastLeadDays: number | string;
};
