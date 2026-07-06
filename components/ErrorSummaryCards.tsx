import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ComparisonRow, ErrorSummary, ForecastRow, MetarRow } from "@/types/weather";

type SummaryCard = {
  label: string;
  value: string | number;
};

type ErrorSummaryCardsProps = {
  forecasts: ForecastRow[];
  metars: MetarRow[];
  comparisons: ComparisonRow[];
  summary: ErrorSummary;
};

const metricLabels: Partial<Record<keyof ErrorSummary, string>> = {
  temperatureC: "Avg temp error",
  windSpeedKt: "Avg wind speed error",
  windDirectionDeg: "Avg wind direction error",
};

export function ErrorSummaryCards({
  forecasts,
  metars,
  comparisons,
  summary,
}: ErrorSummaryCardsProps) {
  const countCards: SummaryCard[] = [
    { label: "Forecast rows", value: forecasts.length },
    { label: "METAR observations", value: metars.length },
    { label: "Matched rows", value: comparisons.length },
  ];
  const metricCards = Object.entries(metricLabels).flatMap<SummaryCard>(
    ([key, label]) => {
      const metric = summary[key as keyof ErrorSummary];

      if (!metric || !label) {
        return [];
      }

      return [{ label, value: metric.meanAbsoluteError.toFixed(1) }];
    }
  );
  const cards = [...countCards, ...metricCards];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.label} size="sm">
          <CardHeader>
            <CardTitle>{card.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
