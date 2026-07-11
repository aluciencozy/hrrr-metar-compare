import type { ComparisonRow, WeatherMetric } from "@/types/weather";

export const WEATHER_METRICS: Array<{
  id: WeatherMetric;
  label: string;
  shortLabel: string;
  unit: string;
  normalizationScale: number;
}> = [
  { id: "temperatureC", label: "Temperature", shortLabel: "Temp", unit: "°C", normalizationScale: 5 },
  { id: "dewPointC", label: "Dew point", shortLabel: "Dew", unit: "°C", normalizationScale: 5 },
  { id: "windSpeedKt", label: "Wind speed", shortLabel: "Wind", unit: "kt", normalizationScale: 10 },
  { id: "windGustKt", label: "Wind gust", shortLabel: "Gust", unit: "kt", normalizationScale: 10 },
  { id: "windDirectionDeg", label: "Wind direction", shortLabel: "Direction", unit: "°", normalizationScale: 180 },
  { id: "pressureHpa", label: "Pressure", shortLabel: "Pressure", unit: "hPa", normalizationScale: 10 },
];

export function metricDefinition(metric: WeatherMetric) {
  return WEATHER_METRICS.find((candidate) => candidate.id === metric)!;
}

export function observedMetric(row: ComparisonRow, metric: WeatherMetric) {
  return row.observation[metric];
}

export function forecastMetric(row: ComparisonRow, metric: WeatherMetric) {
  return row.forecast[metric];
}
