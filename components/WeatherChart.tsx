"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { modelLabel } from "@/lib/models";
import { formatTimeForDisplay } from "@/lib/time";
import type {
  ComparisonRow,
  DisplayTimeZone,
  ForecastModelId,
  WeatherMetric,
} from "@/types/weather";
import { forecastMetric, metricDefinition, observedMetric } from "@/lib/metrics";

type WeatherChartProps = {
  rows: ComparisonRow[];
  timeZone: DisplayTimeZone;
  metric: WeatherMetric;
};

function modelColor(model: string) {
  const hue = Array.from(model).reduce(
    (total, character) => (total * 31 + character.charCodeAt(0)) % 360,
    0
  );
  return `hsl(${hue} 70% 58%)`;
}

export function WeatherChart({ rows, timeZone, metric }: WeatherChartProps) {
  const definition = metricDefinition(metric);
  const models = Array.from(
    new Set(rows.map((row) => row.forecast.model))
  );
  const byTime = new Map<
    string,
    Record<string, string | number | undefined>
  >();

  rows.forEach((row) => {
    const current = byTime.get(row.observationTimeUtc) ?? {
      timeUtc: row.observationTimeUtc,
      observed: observedMetric(row, metric),
    };
    current[row.forecast.model] = forecastMetric(row, metric);
    byTime.set(row.observationTimeUtc, current);
  });

  const data = Array.from(byTime.values())
    .sort((left, right) =>
      String(left.timeUtc).localeCompare(String(right.timeUtc))
    )
    .map((row) => ({
      ...row,
      time: formatTimeForDisplay(String(row.timeUtc), timeZone),
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{definition.label} by model</CardTitle>
      </CardHeader>
      <CardContent className="h-96">
        {data.length === 0 ? (
          <div className="flex h-full items-center text-sm text-muted-foreground">
            Forecast and observed temperature lines will appear when comparison
            data exists.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                stroke="var(--muted-foreground)"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                label={{ value: definition.unit, angle: -90, position: "insideLeft" }}
                stroke="var(--muted-foreground)"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  borderColor: "var(--border)",
                  color: "var(--popover-foreground)",
                }}
                itemStyle={{ color: "var(--popover-foreground)" }}
                labelStyle={{ color: "var(--popover-foreground)" }}
              />
              <Legend />
              {models.map((model) => (
                <Line
                  key={model}
                  type="monotone"
                  dataKey={model}
                  name={modelLabel(model as ForecastModelId)}
                  stroke={modelColor(model)}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              ))}
              <Line
                type="monotone"
                dataKey="observed"
                name="METAR observed"
                stroke="var(--chart-temperature-observed)"
                strokeWidth={3}
                dot={false}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
