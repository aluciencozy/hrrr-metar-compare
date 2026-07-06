"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatUtcForDisplay } from "@/lib/time";
import type { ComparisonRow } from "@/types/weather";

type WeatherChartProps = {
  rows: ComparisonRow[];
};

export function WeatherChart({ rows }: WeatherChartProps) {
  const data = rows.map((row) => ({
    time: formatUtcForDisplay(row.observationTimeUtc),
    forecast: row.forecast.temperatureC,
    observed: row.observation.temperatureC,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Temperature chart</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {data.length === 0 ? (
          <div className="flex h-full items-center text-sm text-muted-foreground">
            A forecast vs observed temperature chart will appear when comparison
            data exists.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="forecast"
                name="Forecast C"
                stroke="var(--chart-2)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="observed"
                name="Observed C"
                stroke="var(--chart-5)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
