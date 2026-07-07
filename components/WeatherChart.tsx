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
import { formatTimeForDisplay } from "@/lib/time";
import type { ComparisonRow, DisplayTimeZone } from "@/types/weather";

type WeatherChartProps = {
  rows: ComparisonRow[];
  timeZone: DisplayTimeZone;
};

export function WeatherChart({ rows, timeZone }: WeatherChartProps) {
  const data = rows.map((row) => ({
    time: formatTimeForDisplay(row.observationTimeUtc, timeZone),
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
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="time"
                stroke="var(--muted-foreground)"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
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
              <Line
                type="monotone"
                dataKey="forecast"
                name="Forecast C"
                stroke="var(--chart-temperature-forecast)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="observed"
                name="Observed C"
                stroke="var(--chart-temperature-observed)"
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
