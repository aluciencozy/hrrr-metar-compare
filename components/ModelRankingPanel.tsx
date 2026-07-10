"use client";

import { Trophy } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FORECAST_MODELS, modelLabel } from "@/lib/models";
import type { ForecastModelId, ModelRanking } from "@/types/weather";

type ModelRankingPanelProps = {
  selectedModels: ForecastModelId[];
  rankings: ModelRanking[];
  isLoading?: boolean;
  onSelectionChange: (models: ForecastModelId[]) => void;
};

export function ModelRankingPanel({
  selectedModels,
  rankings,
  isLoading = false,
  onSelectionChange,
}: ModelRankingPanelProps) {
  const [filter, setFilter] = useState("");
  const visibleGroups = useMemo(() => {
    const query = filter.trim().toLowerCase();
    const visibleModels = query
      ? FORECAST_MODELS.filter((model) =>
          `${model.provider} ${model.label} ${model.scope}`
            .toLowerCase()
            .includes(query)
        )
      : FORECAST_MODELS;

    return Object.entries(
      Object.groupBy(visibleModels, (model) => model.provider)
    );
  }, [filter]);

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
          Select forecast models
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Every selected model appears throughout the page. When two or more
          return data, they are also ranked against the same METAR observations.
        </p>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter by model, provider, or region"
            aria-label="Filter ranking models"
            className="sm:max-w-sm"
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() =>
                onSelectionChange(FORECAST_MODELS.map((model) => model.id))
              }
            >
              Select all
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={isLoading || selectedModels.length === 0}
              onClick={() => onSelectionChange([])}
            >
              Clear
            </Button>
          </div>
        </div>

        <div className="max-h-[32rem] space-y-5 overflow-y-auto rounded-lg border p-4">
          {visibleGroups.map(([provider, models]) => (
            <fieldset key={provider} className="grid gap-2">
              <legend className="mb-2 text-sm font-semibold">{provider}</legend>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {models?.map((model) => (
                  <label
                    key={model.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 hover:bg-muted/50"
                  >
                    <input
                      type="checkbox"
                      className="mt-1 size-4"
                      checked={selectedModels.includes(model.id)}
                      disabled={isLoading}
                      onChange={() => toggle(model.id)}
                    />
                    <span className="grid gap-1">
                      <span className="text-sm font-medium">{model.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {model.scope}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {visibleGroups.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No models match that filter.
            </p>
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          {selectedModels.length} of {FORECAST_MODELS.length} models selected
        </p>

        {selectedModels.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Select at least one model to run a comparison.
          </p>
        )}

        {rankings.length > 1 && (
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
