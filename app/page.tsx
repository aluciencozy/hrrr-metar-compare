import { AlertCircle } from "lucide-react";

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
import type { ForecastRow, MetarRow, SearchValues } from "@/types/weather";

const defaultSearchValues: SearchValues = {
  stationId: "KMCO",
  latitude: 28.4294,
  longitude: -81.309,
  date: new Date().toISOString().slice(0, 10),
};

const forecastRows: ForecastRow[] = [];
const metarRows: MetarRow[] = [];

export default function Home() {
  const comparisonRows = compareForecastToMetars(forecastRows, metarRows);
  const errorSummary = summarizeErrors(comparisonRows);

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

        <SearchForm defaultValues={defaultSearchValues} />

        <Alert>
          <AlertCircle />
          <AlertTitle>Ready for data integration</AlertTitle>
          <AlertDescription>
            This shell uses the KMCO example values and empty result states.
            Live Open-Meteo and METAR fetching will be wired in the next
            implementation slice.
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
