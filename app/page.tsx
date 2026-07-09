"use client";

import { AlertCircle } from "lucide-react";
import { useMemo, useState } from "react";

import { ComparisonTable } from "@/components/ComparisonTable";
import { ErrorSummaryCards } from "@/components/ErrorSummaryCards";
import { ForecastTable } from "@/components/ForecastTable";
import { MetarTable } from "@/components/MetarTable";
import { ModelRankingPanel } from "@/components/ModelRankingPanel";
import { SearchForm } from "@/components/SearchForm";
import { WeatherChart } from "@/components/WeatherChart";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  compareForecastToMetars,
  rankModels,
} from "@/lib/compare";
import {
  fetchAviationWeatherMetars,
  fetchAviationWeatherStation,
} from "@/lib/aviationWeather";
import { fetchOpenMeteoForecast } from "@/lib/openMeteo";
import { searchSchema } from "@/lib/schemas";
import { DEFAULT_DISPLAY_TIME_ZONE } from "@/lib/time";
import type {
  DisplayTimeZone,
  ForecastModelId,
  ForecastRow,
  MetarRow,
  SearchValues,
  StationInfo,
} from "@/types/weather";

function formatLocalDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const defaultSearchValues: SearchValues = {
  stationId: "KMCO",
  date: formatLocalDateInputValue(new Date()),
  forecastLeadDays: 1,
};

async function fetchSelectedModels(
  models: ForecastModelId[],
  values: {
    date: string;
    forecastLeadDays: number;
    latitude: number;
    longitude: number;
  }
) {
  const results: PromiseSettledResult<ForecastRow[]>[] = [];
  const concurrency = 6;

  for (let index = 0; index < models.length; index += concurrency) {
    const batch = models.slice(index, index + concurrency);
    results.push(
      ...(await Promise.allSettled(
        batch.map((model) => fetchOpenMeteoForecast({ ...values, model }))
      ))
    );
  }

  return results;
}

export default function Home() {
  const [forecastGroups, setForecastGroups] = useState<ForecastRow[][]>([]);
  const [metarRows, setMetarRows] = useState<MetarRow[]>([]);
  const [selectedModels, setSelectedModels] = useState<ForecastModelId[]>([
    "ncep_gfs_global",
  ]);
  const [stationInfo, setStationInfo] = useState<StationInfo>();
  const [displayTimeZone, setDisplayTimeZone] = useState<DisplayTimeZone>(
    DEFAULT_DISPLAY_TIME_ZONE
  );
  const [errorMessage, setErrorMessage] = useState<string>();
  const [rankingMessage, setRankingMessage] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const forecastRows = useMemo(
    () => forecastGroups.flat(),
    [forecastGroups]
  );
  const comparisonRows = useMemo(
    () =>
      forecastGroups.flatMap((forecasts) =>
        compareForecastToMetars(forecasts, metarRows)
      ),
    [forecastGroups, metarRows]
  );
  const rankings = useMemo(
    () => rankModels(forecastGroups, metarRows),
    [forecastGroups, metarRows]
  );

  async function handleSearch(values: SearchValues) {
    const parsed = searchSchema.safeParse(values);

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid search.");
      return;
    }

    if (selectedModels.length === 0) {
      setErrorMessage("Select at least one forecast model.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(undefined);
    setRankingMessage(undefined);

    try {
      const station = await fetchAviationWeatherStation(parsed.data);
      const [forecastResults, metars] = await Promise.all([
        fetchSelectedModels(selectedModels, {
          date: parsed.data.date,
          forecastLeadDays: parsed.data.forecastLeadDays,
          latitude: station.latitude,
          longitude: station.longitude,
        }),
        fetchAviationWeatherMetars(parsed.data),
      ]);
      const successfulForecasts = forecastResults.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : []
      );

      if (successfulForecasts.length === 0) {
        const firstFailure = forecastResults.find(
          (result) => result.status === "rejected"
        );
        throw new Error(
          firstFailure?.status === "rejected" &&
            firstFailure.reason instanceof Error
            ? firstFailure.reason.message
            : "The selected forecast models returned no data."
        );
      }

      const failedModelCount =
        selectedModels.length - successfulForecasts.length;

      setStationInfo(station);
      setForecastGroups(successfulForecasts);
      setMetarRows(metars);

      if (failedModelCount > 0) {
        setRankingMessage(
          `${failedModelCount} selected model${failedModelCount === 1 ? "" : "s"} had no data for this location, date, or lead time.${
            successfulForecasts.length >= 2
              ? " Available models were compared and ranked."
              : ""
          }`
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to fetch weather comparison data.";
      setErrorMessage(message);
      setStationInfo(undefined);
      setForecastGroups([]);
      setMetarRows([]);

      if (process.env.NODE_ENV === "development") {
        console.error(error);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Frontend MVP</Badge>
              <Badge variant="secondary">No API keys</Badge>
            </div>
            <div className="grid gap-2">
              <h1 className="text-3xl font-semibold tracking-tight">
                Forecast Model vs METAR Comparison
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                Select one or more Open-Meteo models and compare every
                fixed-lead forecast against AviationWeather.gov METAR
                observations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:pt-7">
            <label
              htmlFor="displayTimeZone"
              className="text-sm font-medium text-muted-foreground"
            >
              Time zone
            </label>
            <Select
              value={displayTimeZone}
              onValueChange={(value) =>
                value && setDisplayTimeZone(value as DisplayTimeZone)
              }
            >
              <SelectTrigger
                id="displayTimeZone"
                size="sm"
                className="min-w-24"
              >
                <SelectValue>
                  {(value) => (value === "UTC" ? "UTC" : "EDT")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="America/New_York">EDT</SelectItem>
                <SelectItem value="UTC">UTC</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <ModelRankingPanel
          selectedModels={selectedModels}
          rankings={rankings}
          isLoading={isLoading}
          onSelectionChange={(models) => {
            setSelectedModels(models);
            setForecastGroups([]);
          }}
        />

        <SearchForm
          defaultValues={defaultSearchValues}
          isLoading={isLoading}
          onSubmit={handleSearch}
        />

        <Alert variant={errorMessage ? "destructive" : "default"}>
          <AlertCircle />
          <AlertTitle>
            {errorMessage
              ? "Weather request failed"
              : isLoading
                ? "Fetching weather data"
                : forecastRows.length > 0 || metarRows.length > 0
                  ? "Weather data loaded"
                  : "Ready for weather data"}
          </AlertTitle>
          <AlertDescription>
            {errorMessage ??
              (isLoading
                ? "Looking up station coordinates, then requesting the selected Open-Meteo models and AviationWeather METAR observations."
                : forecastRows.length > 0 || metarRows.length > 0
                  ? `${forecastRows.length} forecast rows across ${forecastGroups.length} model${forecastGroups.length === 1 ? "" : "s"} and ${metarRows.length} METAR observations loaded for ${
                      stationInfo?.stationId ?? "the selected station"
                    }${
                      stationInfo?.name ? ` (${stationInfo.name})` : ""
                    } using ${forecastRows[0]?.forecastLeadDays === 0 ? "the latest model run" : `${(forecastRows[0]?.forecastLeadDays ?? 0) * 24}-hour lead forecasts`}.`
                  : "Submit the KMCO example values to load fixed-lead forecast and METAR rows.")}
          </AlertDescription>
        </Alert>

        {rankingMessage && (
          <Alert>
            <AlertCircle />
            <AlertTitle>Some model data is unavailable</AlertTitle>
            <AlertDescription>{rankingMessage}</AlertDescription>
          </Alert>
        )}

        <ErrorSummaryCards rankings={rankings} />

        <Separator />

        <section className="grid gap-6">
          <ComparisonTable rows={comparisonRows} timeZone={displayTimeZone} />
          <WeatherChart rows={comparisonRows} timeZone={displayTimeZone} />
          <ForecastTable rows={forecastRows} timeZone={displayTimeZone} />
          <MetarTable rows={metarRows} timeZone={displayTimeZone} />
        </section>
      </div>
    </main>
  );
}
