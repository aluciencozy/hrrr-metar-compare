"use client";

import { BookOpen, Info, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ForecastTable } from "@/components/ForecastTable";
import { MetarTable } from "@/components/MetarTable";
import { WeatherChart } from "@/components/WeatherChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { modelLabel } from "@/lib/models";
import { forecastMetric, metricDefinition, observedMetric, WEATHER_METRICS } from "@/lib/metrics";
import { formatTimeForDisplay } from "@/lib/time";
import type { ComparisonRow, DisplayTimeZone, ForecastRow, MetarRow, ModelRanking, ResultsTab, StationInfo, WeatherMetric } from "@/types/weather";

type Props = {
  comparisons: ComparisonRow[];
  forecasts: ForecastRow[];
  metars: MetarRow[];
  rankings: ModelRanking[];
  station?: StationInfo;
  timeZone: DisplayTimeZone;
  metric: WeatherMetric;
  tab: ResultsTab;
  isStale: boolean;
  onMetricChange: (metric: WeatherMetric) => void;
  onTabChange: (tab: ResultsTab) => void;
};

export function ResultsWorkspace(props: Props) {
  const [methodOpen, setMethodOpen] = useState(false);
  const [rankingView, setRankingView] = useState<"overall" | "metric">("overall");
  const methodPanel = useRef<HTMLElement>(null);
  const methodTrigger = useRef<HTMLButtonElement>(null);
  const definition = metricDefinition(props.metric);
  const metricRankings = [...props.rankings].filter((ranking) => ranking.summary[props.metric]).sort((a, b) => a.summary[props.metric]!.meanAbsoluteError - b.summary[props.metric]!.meanAbsoluteError);
  const displayedRankings = rankingView === "overall" ? props.rankings : metricRankings;

  useEffect(() => {
    if (!methodOpen) return;
    const trigger = methodTrigger.current;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMethodOpen(false);
      if (event.key === "Tab" && methodPanel.current) {
        const focusable = Array.from(methodPanel.current.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
        const first = focusable[0]; const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => { window.removeEventListener("keydown", handleKey); trigger?.focus(); };
  }, [methodOpen]);

  return (
    <section className={`relative transition ${props.isStale ? "pointer-events-none opacity-50" : ""}`} aria-busy={props.isStale}>
      {props.isStale && <div className="absolute inset-x-0 top-16 z-20 mx-auto w-fit rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg">Loading a new comparison…</div>}
      <Tabs value={props.tab} onValueChange={(value) => props.onTabChange(value as ResultsTab)}>
        <div className="flex flex-col gap-3 border-b pb-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList variant="line" className="max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="trends">Trends</TabsTrigger><TabsTrigger value="hourly">Hourly comparison</TabsTrigger><TabsTrigger value="raw">Raw data</TabsTrigger>
          </TabsList>
          {props.tab !== "raw" && <MetricSelect value={props.metric} onChange={props.onMetricChange} />}
        </div>

        <TabsContent value="overview" className="mt-5 space-y-5">
          <div className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
            <Card>
              <CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>Model leaderboard</CardTitle><p className="mt-1 text-sm text-muted-foreground">{rankingView === "overall" ? "Overall normalized error across available metrics." : `Ranked by ${definition.label.toLowerCase()} mean absolute error.`}</p><div className="mt-3 flex gap-1 rounded-lg bg-muted p-1"><Button size="xs" variant={rankingView === "overall" ? "default" : "ghost"} onClick={() => setRankingView("overall")}>Overall</Button><Button size="xs" variant={rankingView === "metric" ? "default" : "ghost"} onClick={() => setRankingView("metric")}>{definition.shortLabel}</Button></div></div><Button ref={methodTrigger} variant="outline" size="sm" onClick={() => setMethodOpen(true)}><Info /> Methodology</Button></div></CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full min-w-[38rem] text-left tabular-nums"><thead className="border-b text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="p-3">Rank</th><th className="p-3">Model</th><th className="p-3 text-right">{rankingView === "overall" ? "Score" : `${definition.shortLabel} MAE`}</th><th className="p-3 text-right">Matches</th><th className="p-3 text-right">Temp</th><th className="p-3 text-right">Wind</th><th className="p-3 text-right">Pressure</th></tr></thead><tbody>{displayedRankings.map((ranking, index) => <tr key={ranking.model} className="border-b last:border-0"><td className="p-3"><Badge variant={index === 0 ? "default" : "secondary"}>#{index + 1}</Badge></td><td className="p-3 font-medium">{modelLabel(ranking.model)}</td><td className="p-3 text-right font-semibold">{rankingView === "overall" ? ranking.score.toFixed(3) : `${ranking.summary[props.metric]?.meanAbsoluteError.toFixed(1)} ${definition.unit}`}</td><td className="p-3 text-right text-muted-foreground">{ranking.matchedObservations}</td><MetricCell value={ranking.summary.temperatureC?.meanAbsoluteError} unit="°" /><MetricCell value={ranking.summary.windSpeedKt?.meanAbsoluteError} unit=" kt" /><MetricCell value={ranking.summary.pressureHpa?.meanAbsoluteError} unit=" hPa" /></tr>)}</tbody></table>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-sky-50 to-white dark:from-sky-950/40 dark:to-card">
              <CardHeader><CardTitle>Comparison context</CardTitle></CardHeader><CardContent className="grid gap-4"><Context label="Station" value={`${props.station?.stationId ?? "—"}${props.station?.name ? ` · ${props.station.name}` : ""}`} /><Context label="Models returned" value={String(props.rankings.length)} /><Context label="Matched observations" value={String(Math.max(0, ...props.rankings.map((ranking) => ranking.matchedObservations)))} /><p className="rounded-lg border bg-background/70 p-3 text-xs leading-5 text-muted-foreground">Lower errors are better. Every model is scored against the same available METAR observations.</p></CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="mt-5"><WeatherChart rows={props.comparisons} timeZone={props.timeZone} metric={props.metric} /></TabsContent>
        <TabsContent value="hourly" className="mt-5"><HourlyMatrix rows={props.comparisons} metric={props.metric} timeZone={props.timeZone} /></TabsContent>
        <TabsContent value="raw" className="mt-5"><Tabs defaultValue="forecast"><TabsList><TabsTrigger value="forecast">Forecast rows</TabsTrigger><TabsTrigger value="metar">METAR observations</TabsTrigger></TabsList><TabsContent value="forecast" className="mt-4"><ForecastTable rows={props.forecasts} timeZone={props.timeZone} /></TabsContent><TabsContent value="metar" className="mt-4"><MetarTable rows={props.metars} timeZone={props.timeZone} /></TabsContent></Tabs></TabsContent>
      </Tabs>

      {methodOpen && <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45" onMouseDown={(event) => event.target === event.currentTarget && setMethodOpen(false)}><aside ref={methodPanel} role="dialog" aria-modal="true" aria-labelledby="method-title" className="h-full w-full max-w-md overflow-y-auto bg-background p-6 shadow-2xl"><div className="flex justify-between gap-4"><div><BookOpen className="mb-4 size-8 text-primary" /><h2 id="method-title" className="text-xl font-semibold">How rankings work</h2></div><Button autoFocus variant="ghost" size="icon" aria-label="Close methodology" onClick={() => setMethodOpen(false)}><X /></Button></div><div className="mt-6 space-y-5 text-sm leading-6 text-muted-foreground"><p>Each METAR is paired with the nearest forecast hour when the timestamps are within 30 minutes.</p><p>For each available variable, the app calculates mean absolute error. Missing observations are omitted from that variable rather than treated as zero.</p><p>The overall score normalizes temperature and dew point by 5 °C, wind and gusts by 10 kt, direction by 180°, and pressure by 10 hPa, then averages the available normalized errors. Lower is better.</p><p>This is a practical side-by-side comparison, not formal forecast skill verification.</p></div></aside></div>}
    </section>
  );
}

function MetricSelect({ value, onChange }: { value: WeatherMetric; onChange: (value: WeatherMetric) => void }) { return <Select value={value} onValueChange={(next) => next && onChange(next as WeatherMetric)}><SelectTrigger className="w-full sm:w-48" aria-label="Weather metric"><SelectValue>{(metric) => metricDefinition(metric as WeatherMetric).label}</SelectValue></SelectTrigger><SelectContent>{WEATHER_METRICS.map((metric) => <SelectItem key={metric.id} value={metric.id}>{metric.label}</SelectItem>)}</SelectContent></Select>; }
function MetricCell({ value, unit }: { value?: number; unit: string }) { return <td className="p-3 text-right text-muted-foreground">{value === undefined ? "—" : `${value.toFixed(1)}${unit}`}</td>; }
function Context({ label, value }: { label: string; value: string }) { return <div><div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 font-medium">{value}</div></div>; }

function HourlyMatrix({ rows, metric, timeZone }: { rows: ComparisonRow[]; metric: WeatherMetric; timeZone: DisplayTimeZone }) {
  const definition = metricDefinition(metric);
  const models = Array.from(new Set(rows.map((row) => row.forecast.model)));
  const times = Array.from(new Set(rows.map((row) => row.observationTimeUtc))).sort();
  return <Card><CardHeader><CardTitle>{definition.label} hourly matrix <span className="font-normal text-muted-foreground">({definition.unit})</span></CardTitle></CardHeader><CardContent className="overflow-x-auto"><table className="w-full min-w-[42rem] text-sm tabular-nums"><thead><tr className="border-b"><th className="sticky left-0 bg-card p-3 text-left">Observed time</th><th className="p-3 text-right">METAR</th>{models.map((model) => <th key={model} className="p-3 text-right">{modelLabel(model)}</th>)}</tr></thead><tbody>{times.map((time) => { const timeRows = rows.filter((row) => row.observationTimeUtc === time); const observed = timeRows[0] ? observedMetric(timeRows[0], metric) : undefined; return <tr key={time} className="border-b last:border-0"><td className="sticky left-0 whitespace-nowrap bg-card p-3 font-medium">{formatTimeForDisplay(time, timeZone)}</td><td className="bg-sky-50 p-3 text-right font-semibold dark:bg-sky-950/30">{observed ?? "—"}</td>{models.map((model) => { const row = timeRows.find((candidate) => candidate.forecast.model === model); const value = row ? forecastMetric(row, metric) : undefined; const error = row?.errors[metric]; const intensity = error === undefined ? 0 : Math.min(error / definition.normalizationScale, 1); return <td key={model} className="p-3 text-right" style={{ backgroundColor: error === undefined ? undefined : `color-mix(in oklch, var(--destructive) ${Math.round(intensity * 18)}%, transparent)` }} title={error === undefined ? "No matched value" : `Absolute error: ${error.toFixed(1)} ${definition.unit}`}>{value ?? "—"}</td>; })}</tr>; })}</tbody></table></CardContent></Card>;
}
