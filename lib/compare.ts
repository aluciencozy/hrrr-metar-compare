import type {
  ComparisonErrors,
  ComparisonRow,
  ErrorSummary,
  ForecastRow,
  MetarRow,
  ModelRanking,
} from "@/types/weather";
import { minutesBetweenUtc } from "@/lib/time";
import { roundTo } from "@/lib/units";

const MAX_MATCH_DELTA_MINUTES = 30;

function absoluteError(forecast?: number, observed?: number) {
  if (forecast === undefined || observed === undefined) {
    return undefined;
  }

  return Math.abs(forecast - observed);
}

export function angularErrorDeg(forecast?: number, observed?: number) {
  if (forecast === undefined || observed === undefined) {
    return undefined;
  }

  const rawDifference = Math.abs(forecast - observed) % 360;
  return Math.min(rawDifference, 360 - rawDifference);
}

function calculateErrors(
  forecast: ForecastRow,
  observation: MetarRow
): ComparisonErrors {
  return {
    temperatureC: absoluteError(forecast.temperatureC, observation.temperatureC),
    dewPointC: absoluteError(forecast.dewPointC, observation.dewPointC),
    windSpeedKt: absoluteError(forecast.windSpeedKt, observation.windSpeedKt),
    windGustKt: absoluteError(forecast.windGustKt, observation.windGustKt),
    windDirectionDeg: angularErrorDeg(
      forecast.windDirectionDeg,
      observation.windDirectionDeg
    ),
    pressureHpa: absoluteError(forecast.pressureHpa, observation.pressureHpa),
  };
}

function nearestForecast(
  observation: MetarRow,
  forecasts: ForecastRow[]
): { forecast: ForecastRow; deltaMinutes: number } | undefined {
  return forecasts
    .map((forecast) => ({
      forecast,
      deltaMinutes: minutesBetweenUtc(
        observation.observationTimeUtc,
        forecast.timeUtc
      ),
    }))
    .sort((left, right) => left.deltaMinutes - right.deltaMinutes)[0];
}

export function compareForecastToMetars(
  forecasts: ForecastRow[],
  observations: MetarRow[]
): ComparisonRow[] {
  return observations.flatMap((observation) => {
    const match = nearestForecast(observation, forecasts);

    if (!match || match.deltaMinutes > MAX_MATCH_DELTA_MINUTES) {
      return [];
    }

    return [
      {
        stationId: observation.stationId,
        observationTimeUtc: observation.observationTimeUtc,
        forecastTimeUtc: match.forecast.timeUtc,
        timeDeltaMinutes: match.deltaMinutes,
        forecast: match.forecast,
        observation,
        errors: calculateErrors(match.forecast, observation),
      },
    ];
  });
}

export function summarizeErrors(comparisons: ComparisonRow[]): ErrorSummary {
  const keys: (keyof ComparisonErrors)[] = [
    "temperatureC",
    "dewPointC",
    "windSpeedKt",
    "windGustKt",
    "windDirectionDeg",
    "pressureHpa",
  ];

  return keys.reduce<ErrorSummary>((summary, key) => {
    const values = comparisons
      .map((comparison) => comparison.errors[key])
      .filter((value): value is number => value !== undefined);

    if (values.length === 0) {
      return summary;
    }

    summary[key] = {
      count: values.length,
      meanAbsoluteError: roundTo(
        values.reduce((total, value) => total + value, 0) / values.length
      ),
      maxAbsoluteError: roundTo(Math.max(...values)),
    };

    return summary;
  }, {});
}

const RANKING_SCALES: Partial<Record<keyof ComparisonErrors, number>> = {
  temperatureC: 5,
  dewPointC: 5,
  windSpeedKt: 10,
  windGustKt: 10,
  windDirectionDeg: 180,
  pressureHpa: 10,
};

export function rankModels(
  forecastsByModel: ForecastRow[][],
  observations: MetarRow[]
): ModelRanking[] {
  return forecastsByModel
    .flatMap<ModelRanking>((forecasts) => {
      const first = forecasts[0];
      if (!first) return [];

      const comparisons = compareForecastToMetars(forecasts, observations);
      const summary = summarizeErrors(comparisons);
      const normalizedErrors = Object.entries(RANKING_SCALES).flatMap(
        ([key, scale]) => {
          const metric = summary[key as keyof ComparisonErrors];
          return metric && scale ? [metric.meanAbsoluteError / scale] : [];
        }
      );

      if (comparisons.length === 0 || normalizedErrors.length === 0) return [];

      return [{
        model: first.model,
        score: roundTo(
          normalizedErrors.reduce((total, value) => total + value, 0) /
            normalizedErrors.length,
          3
        ),
        matchedObservations: comparisons.length,
        metricsCompared: normalizedErrors.length,
        summary,
      }];
    })
    .sort((left, right) => left.score - right.score);
}
