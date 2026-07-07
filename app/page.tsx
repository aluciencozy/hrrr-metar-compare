"use client";

import { AlertCircle } from "lucide-react";
import { useMemo, useState } from "react";

import { ComparisonTable } from "@/components/ComparisonTable";
import { ErrorSummaryCards } from "@/components/ErrorSummaryCards";
import { ForecastTable } from "@/components/ForecastTable";
import { MetarTable } from "@/components/MetarTable";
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
import { compareForecastToMetars, summarizeErrors } from "@/lib/compare";
import {
  fetchAviationWeatherMetars,
  fetchAviationWeatherStation,
} from "@/lib/aviationWeather";
import { fetchOpenMeteoForecast } from "@/lib/openMeteo";
import { searchSchema } from "@/lib/schemas";
import { DEFAULT_DISPLAY_TIME_ZONE } from "@/lib/time";
import type {
  DisplayTimeZone,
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

export default function Home() {
  const [forecastRows, setForecastRows] = useState<ForecastRow[]>([]);
  const [metarRows, setMetarRows] = useState<MetarRow[]>([]);
  const [stationInfo, setStationInfo] = useState<StationInfo>();
  const [displayTimeZone, setDisplayTimeZone] = useState<DisplayTimeZone>(
    DEFAULT_DISPLAY_TIME_ZONE
  );
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const comparisonRows = useMemo(
    () => compareForecastToMetars(forecastRows, metarRows),
    [forecastRows, metarRows]
  );
  const errorSummary = useMemo(
    () => summarizeErrors(comparisonRows),
    [comparisonRows]
  );

  async function handleSearch(values: SearchValues) {
    const parsed = searchSchema.safeParse(values);

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid search.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(undefined);

    try {
      const station = await fetchAviationWeatherStation(parsed.data);
      const [forecasts, metars] = await Promise.all([
        fetchOpenMeteoForecast({
          date: parsed.data.date,
          forecastLeadDays: parsed.data.forecastLeadDays,
          latitude: station.latitude,
          longitude: station.longitude,
        }),
        fetchAviationWeatherMetars(parsed.data),
      ]);
      setStationInfo(station);
      setForecastRows(forecasts);
      setMetarRows(metars);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to fetch weather comparison data.";
      setErrorMessage(message);
      setStationInfo(undefined);
      setForecastRows([]);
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
                HRRR vs METAR Weather Comparison
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                Enter an airport station to compare fixed-lead Open-Meteo
                forecast values against AviationWeather.gov METAR observations.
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
                ? "Looking up station coordinates, then requesting Open-Meteo forecast rows and AviationWeather METAR observations."
                : forecastRows.length > 0 || metarRows.length > 0
                  ? `${forecastRows.length} forecast rows and ${metarRows.length} METAR observations loaded for ${
                      stationInfo?.stationId ?? "the selected station"
                    }${
                      stationInfo?.name ? ` (${stationInfo.name})` : ""
                    } using ${forecastRows[0]?.forecastLeadDays === 0 ? "the latest model run" : `${(forecastRows[0]?.forecastLeadDays ?? 0) * 24}-hour lead forecasts`}.`
                  : "Submit the KMCO example values to load fixed-lead forecast and METAR rows.")}
          </AlertDescription>
        </Alert>

        <ErrorSummaryCards
          summary={errorSummary}
        />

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
