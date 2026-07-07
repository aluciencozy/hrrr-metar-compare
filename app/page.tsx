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
import { compareForecastToMetars, summarizeErrors } from "@/lib/compare";
import { fetchAviationWeatherMetars } from "@/lib/aviationWeather";
import { fetchOpenMeteoForecast } from "@/lib/openMeteo";
import { searchSchema } from "@/lib/schemas";
import type { ForecastRow, MetarRow, SearchValues } from "@/types/weather";

function formatLocalDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const defaultSearchValues: SearchValues = {
  stationId: "KMCO",
  latitude: 28.4294,
  longitude: -81.309,
  date: formatLocalDateInputValue(new Date()),
};

export default function Home() {
  const [forecastRows, setForecastRows] = useState<ForecastRow[]>([]);
  const [metarRows, setMetarRows] = useState<MetarRow[]>([]);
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
      const [forecasts, metars] = await Promise.all([
        fetchOpenMeteoForecast(parsed.data),
        fetchAviationWeatherMetars(parsed.data),
      ]);
      setForecastRows(forecasts);
      setMetarRows(metars);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to fetch weather comparison data.";
      setErrorMessage(message);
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
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Frontend MVP</Badge>
            <Badge variant="secondary">No API keys</Badge>
          </div>
          <div className="grid gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              HRRR vs METAR Weather Comparison
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
              Enter an airport station and coordinates to compare Open-Meteo
              forecast values against AviationWeather.gov METAR observations.
            </p>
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
                ? "Requesting Open-Meteo forecast rows and AviationWeather METAR observations."
                : forecastRows.length > 0 || metarRows.length > 0
                  ? `${forecastRows.length} forecast rows and ${metarRows.length} METAR observations loaded.`
                  : "Submit the KMCO example values to load live forecast and METAR rows.")}
          </AlertDescription>
        </Alert>

        <ErrorSummaryCards
          forecasts={forecastRows}
          metars={metarRows}
          comparisons={comparisonRows}
          summary={errorSummary}
        />

        <Separator />

        <section className="grid gap-6">
          <ComparisonTable rows={comparisonRows} />
          <WeatherChart rows={comparisonRows} />
          <ForecastTable rows={forecastRows} />
          <MetarTable rows={metarRows} />
        </section>
      </div>
    </main>
  );
}
