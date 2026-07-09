import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { modelLabel } from "@/lib/models";
import type { ModelRanking } from "@/types/weather";

type ErrorSummaryCardsProps = {
  rankings: ModelRanking[];
};

export function ErrorSummaryCards({ rankings }: ErrorSummaryCardsProps) {
  if (rankings.length === 0) {
    return null;
  }

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {rankings.map((ranking) => (
        <Card key={ranking.model} size="sm">
          <CardHeader>
            <CardTitle>{modelLabel(ranking.model)}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3">
            <Metric
              label="Temp"
              value={ranking.summary.temperatureC?.meanAbsoluteError}
              unit="°C"
            />
            <Metric
              label="Wind"
              value={ranking.summary.windSpeedKt?.meanAbsoluteError}
              unit=" kt"
            />
            <Metric
              label="Direction"
              value={ranking.summary.windDirectionDeg?.meanAbsoluteError}
              unit="°"
            />
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function Metric({
  label,
  value,
  unit,
}: {
  label: string;
  value?: number;
  unit: string;
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label} MAE</div>
      <div className="text-lg font-semibold">
        {value === undefined ? "—" : `${value.toFixed(1)}${unit}`}
      </div>
    </div>
  );
}
