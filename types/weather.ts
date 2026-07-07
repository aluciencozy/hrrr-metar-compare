export type ForecastRow = {
  source: "open-meteo";
  model: "hrrr" | "gfs-hrrr" | string;
  timeUtc: string;
  temperatureC?: number;
  dewPointC?: number;
  windSpeedKt?: number;
  windGustKt?: number;
  windDirectionDeg?: number;
  pressureHpa?: number;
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

export type SearchValues = {
  stationId: string;
  latitude: number | string;
  longitude: number | string;
  date: string;
};
