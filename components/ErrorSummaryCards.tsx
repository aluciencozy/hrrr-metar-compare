import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ErrorSummary } from "@/types/weather";

type SummaryCard = {
  label: string;
  value: string | number;
};

type ErrorSummaryCardsProps = {
  summary: ErrorSummary;
};

const metricLabels: Partial<Record<keyof ErrorSummary, string>> = {
  temperatureC: "Avg temp error",
  windSpeedKt: "Avg wind speed error",
  windDirectionDeg: "Avg wind direction error",
};

export function ErrorSummaryCards({
  summary,
}: ErrorSummaryCardsProps) {
  const metricCards = Object.entries(metricLabels).flatMap<SummaryCard>(
    ([key, label]) => {
      const metric = summary[key as keyof ErrorSummary];

      if (!metric || !label) {
        return [];
      }

      return [{ label, value: metric.meanAbsoluteError.toFixed(1) }];
    }
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {metricCards.map((card) => (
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
