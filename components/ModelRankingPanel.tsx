import { Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FORECAST_MODELS, modelLabel } from "@/lib/models";
import type { ForecastModelId, ModelRanking } from "@/types/weather";

type ModelRankingPanelProps = {
  selectedModels: ForecastModelId[];
  rankings: ModelRanking[];
  onSelectionChange: (models: ForecastModelId[]) => void;
};

export function ModelRankingPanel({
  selectedModels,
  rankings,
  onSelectionChange,
}: ModelRankingPanelProps) {
  const toggle = (model: ForecastModelId) => {
    onSelectionChange(
      selectedModels.includes(model)
        ? selectedModels.filter((candidate) => candidate !== model)
        : [...selectedModels, model]
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="size-4" />
          Compare and rank models
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Optional. Choose at least two models, then run Compare. Lower scores
          indicate less error against METAR observations.
        </p>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FORECAST_MODELS.map((model) => (
            <label
              key={model.id}
              className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 hover:bg-muted/50"
            >
              <input
                type="checkbox"
                className="mt-1 size-4"
                checked={selectedModels.includes(model.id)}
                onChange={() => toggle(model.id)}
              />
              <span className="grid gap-1">
                <span className="text-sm font-medium">{model.label}</span>
                <span className="text-xs text-muted-foreground">
                  {model.description}
                </span>
              </span>
            </label>
          ))}
        </div>

        {selectedModels.length === 1 && (
          <p className="text-sm text-muted-foreground">
            Select one more model to enable ranking.
          </p>
        )}

        {rankings.length > 0 && (
          <ol className="grid gap-3">
            {rankings.map((ranking, index) => (
              <li
                key={ranking.model}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
              >
                <div className="flex items-center gap-3">
                  <Badge variant={index === 0 ? "default" : "secondary"}>
                    #{index + 1}
                  </Badge>
                  <div>
                    <div className="font-medium">{modelLabel(ranking.model)}</div>
                    <div className="text-xs text-muted-foreground">
                      {ranking.matchedObservations} matched observations ·{" "}
                      {ranking.metricsCompared} scored variables
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold">
                    {ranking.score.toFixed(3)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    normalized error
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}

        <p className="text-xs leading-5 text-muted-foreground">
          Score averages normalized mean absolute error for temperature, dew
          point, wind speed, gusts, direction, and pressure when available.
          Time zone changes labels only; all models are matched to the same UTC
          observations.
        </p>
      </CardContent>
    </Card>
  );
}
