"use client";

import { AlertCircle, BarChart3, CheckCircle2, CloudSun, LineChart, Table2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { ComparisonToolbar } from "@/components/ComparisonToolbar";
import { ResultsWorkspace } from "@/components/ResultsWorkspace";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { compareForecastToMetars, rankModels } from "@/lib/compare";
import { fetchAviationWeatherMetars, fetchAviationWeatherStation } from "@/lib/aviationWeather";
import { FORECAST_MODEL_IDS, isForecastModelId, modelLabel, recommendedModels } from "@/lib/models";
import { fetchOpenMeteoForecast } from "@/lib/openMeteo";
import { searchSchema } from "@/lib/schemas";
import type { DisplayTimeZone, ForecastModelId, ForecastRow, MetarRow, ResultsTab, SearchValues, StationInfo, WeatherMetric } from "@/types/weather";

function localDate() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
const defaults: SearchValues = { stationId: "KMCO", date: localDate(), forecastLeadDays: 1 };
const validTabs: ResultsTab[] = ["overview", "trends", "hourly", "raw"];

type AppliedSetup = { values: SearchValues; models: ForecastModelId[] };

function parseUrl(params: URLSearchParams): AppliedSetup | undefined {
  const stationId = params.get("station")?.toUpperCase();
  const date = params.get("date");
  const lead = Number(params.get("lead"));
  const models = (params.get("models")?.split(",") ?? []).filter(isForecastModelId).slice(0, 6);
  if (!stationId || !date || !Number.isInteger(lead) || lead < 0 || lead > 7 || models.length === 0) return;
  const values = { stationId, date, forecastLeadDays: lead };
  return searchSchema.safeParse(values).success ? { values, models } : undefined;
}

async function fetchModels(models: ForecastModelId[], values: { date: string; forecastLeadDays: number; latitude: number; longitude: number }) {
  const results: Array<{ model: ForecastModelId; result: PromiseSettledResult<ForecastRow[]> }> = [];
  for (let index = 0; index < models.length; index += 6) {
    const batch = models.slice(index, index + 6);
    const settled = await Promise.allSettled(batch.map((model) => fetchOpenMeteoForecast({ ...values, model })));
    results.push(...settled.map((result, resultIndex) => ({ model: batch[resultIndex]!, result })));
  }
  return results;
}

export function ComparisonWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = useMemo(() => parseUrl(new URLSearchParams(searchParams.toString())), [searchParams]);
  const [values, setValues] = useState<SearchValues>(initial?.values ?? defaults);
  const [models, setModels] = useState<ForecastModelId[]>(initial?.models ?? recommendedModels(String(defaults.stationId)));
  const [applied, setApplied] = useState<AppliedSetup>();
  const [forecastGroups, setForecastGroups] = useState<ForecastRow[][]>([]);
  const [metars, setMetars] = useState<MetarRow[]>([]);
  const [station, setStation] = useState<StationInfo>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [metric, setMetric] = useState<WeatherMetric>("temperatureC");
  const [tab, setTab] = useState<ResultsTab>(() => { const value = searchParams.get("tab") as ResultsTab; return validTabs.includes(value) ? value : "overview"; });
  const [timeZone, setTimeZone] = useState<DisplayTimeZone>("UTC");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const autoRan = useRef(false);

  const forecasts = useMemo(() => forecastGroups.flat(), [forecastGroups]);
  const comparisons = useMemo(() => forecastGroups.flatMap((group) => compareForecastToMetars(group, metars)), [forecastGroups, metars]);
  const rankings = useMemo(() => rankModels(forecastGroups, metars), [forecastGroups, metars]);
  const isDirty = !applied || JSON.stringify(values) !== JSON.stringify(applied.values) || models.join() !== applied.models.join();

  useEffect(() => {
    const storedTheme = localStorage.getItem("weather-theme");
    const nextTheme = storedTheme === "dark" || storedTheme === "light" ? storedTheme : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const storedZone = localStorage.getItem("weather-time-zone");
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    queueMicrotask(() => { setTheme(nextTheme); setTimeZone(storedZone === "local" ? "local" : "UTC"); });
  }, []);

  // A complete initial URL intentionally runs once; later URL updates only restore navigation state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (initial && !autoRan.current) { autoRan.current = true; void runComparison(initial, false); } }, [initial]);

  useEffect(() => {
    const restoreFromHistory = () => {
      const params = new URLSearchParams(window.location.search);
      const restored = parseUrl(params);
      const restoredTab = params.get("tab") as ResultsTab;
      setTab(validTabs.includes(restoredTab) ? restoredTab : "overview");
      if (restored) {
        setValues(restored.values);
        setModels(restored.models);
        void runComparison(restored, false);
      }
    };
    window.addEventListener("popstate", restoreFromHistory);
    return () => window.removeEventListener("popstate", restoreFromHistory);
    // History restoration intentionally uses the latest request function without resubscribing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateUrl(setup: AppliedSetup, nextTab = tab) {
    const params = new URLSearchParams();
    params.set("station", String(setup.values.stationId)); params.set("date", String(setup.values.date)); params.set("lead", String(setup.values.forecastLeadDays)); params.set("models", setup.models.join(","));
    if (nextTab !== "overview") params.set("tab", nextTab);
    router.push(`/?${params.toString()}`, { scroll: false });
  }

  async function runComparison(setup: AppliedSetup = { values, models }, syncUrl = true) {
    const parsed = searchSchema.safeParse(setup.values);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Invalid comparison setup."); return; }
    if (setup.models.length === 0 || setup.models.length > 6 || setup.models.some((model) => !FORECAST_MODEL_IDS.includes(model))) { setError("Choose between one and six valid forecast models."); return; }
    setIsLoading(true); setError(undefined); setNotice(undefined);
    try {
      const stationResult = await fetchAviationWeatherStation(parsed.data);
      const [forecastResults, metarResults] = await Promise.all([fetchModels(setup.models, { date: parsed.data.date, forecastLeadDays: parsed.data.forecastLeadDays, latitude: stationResult.latitude, longitude: stationResult.longitude }), fetchAviationWeatherMetars(parsed.data)]);
      const successful = forecastResults.flatMap(({ result }) => result.status === "fulfilled" ? [result.value] : []);
      if (successful.length === 0) { const failure = forecastResults.find(({ result }) => result.status === "rejected")?.result; throw new Error(failure?.status === "rejected" && failure.reason instanceof Error ? failure.reason.message : "The selected models returned no data."); }
      setStation(stationResult); setForecastGroups(successful); setMetars(metarResults); setApplied({ values: parsed.data, models: setup.models }); setValues(parsed.data); setModels(setup.models); if (syncUrl) updateUrl({ values: parsed.data, models: setup.models });
      const failures = forecastResults.filter(({ result }) => result.status === "rejected").map(({ model }) => modelLabel(model));
      if (failures.length) setNotice(`${failures.join(", ")} returned no data. Available models were compared.`);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to load weather comparison data."); }
    finally { setIsLoading(false); }
  }

  function changeTab(next: ResultsTab) { setTab(next); if (applied) updateUrl(applied, next); }
  function changeTheme(next: "light" | "dark") { setTheme(next); localStorage.setItem("weather-theme", next); document.documentElement.classList.toggle("dark", next === "dark"); }
  function changeZone(next: DisplayTimeZone) { setTimeZone(next); localStorage.setItem("weather-time-zone", next); }
  function reset() { setValues(defaults); setModels(recommendedModels(String(defaults.stationId))); setError(undefined); }

  return <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,oklch(0.93_0.04_230/.55),transparent_32rem)] dark:bg-[radial-gradient(circle_at_top_left,oklch(0.25_0.05_235/.4),transparent_32rem)]">
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 py-3 sm:flex-row sm:items-end sm:justify-between"><div><div className="mb-3 flex gap-2"><Badge variant="secondary"><CloudSun /> Model verification</Badge><Badge variant="outline">METAR observed</Badge></div><h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">Which forecast model got it right?</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Compare up to six weather models against airport observations, rank their accuracy, and inspect where their forecasts diverged.</p></div>{applied && <div className="text-sm text-muted-foreground sm:text-right"><div className="font-medium text-foreground">{applied.values.stationId} · {applied.values.date}</div><div>{applied.models.length} models · {Number(applied.values.forecastLeadDays) ? `${Number(applied.values.forecastLeadDays) * 24}h lead` : "Latest run"}</div></div>}</header>
      <ComparisonToolbar values={values} selectedModels={models} isDirty={isDirty} isLoading={isLoading} displayTimeZone={timeZone} theme={theme} onValuesChange={setValues} onModelsChange={setModels} onTimeZoneChange={changeZone} onThemeChange={changeTheme} onCompare={() => void runComparison()} onReset={reset} />
      {error && <Alert variant="destructive"><AlertCircle /><AlertTitle>Comparison could not be loaded</AlertTitle><AlertDescription>{error}{applied ? " The last successful comparison remains available below." : ""}</AlertDescription></Alert>}
      {notice && <Alert><AlertCircle /><AlertTitle>Some model data is unavailable</AlertTitle><AlertDescription>{notice}</AlertDescription></Alert>}
      {!applied && !isLoading ? <EmptyState /> : applied ? <ResultsWorkspace comparisons={comparisons} forecasts={forecasts} metars={metars} rankings={rankings} station={station} timeZone={timeZone} metric={metric} tab={tab} isStale={isLoading} onMetricChange={setMetric} onTabChange={changeTab} /> : <Card><CardContent className="flex min-h-72 items-center justify-center text-muted-foreground">Loading comparison…</CardContent></Card>}
    </div>
  </main>;
}

function EmptyState() { return <section className="grid gap-4 py-4 lg:grid-cols-[1.2fr_.8fr]"><Card className="border-dashed bg-card/70"><CardContent className="flex min-h-80 flex-col items-center justify-center px-6 text-center"><div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><BarChart3 className="size-7" /></div><h2 className="mt-5 text-xl font-semibold">Run your first model comparison</h2><p className="mt-2 max-w-lg leading-6 text-muted-foreground">The KMCO example is ready above. Choose models or use the recommended set, then press Compare to see which forecast best matched observed conditions.</p><div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground"><span className="rounded-full border px-3 py-1.5">No API keys</span><span className="rounded-full border px-3 py-1.5">Up to 6 models</span><span className="rounded-full border px-3 py-1.5">Hourly METAR matching</span></div></CardContent></Card><div className="grid gap-3"><Preview icon={<CheckCircle2 />} title="Rank model accuracy" text="See the overall winner and compare error by weather variable." /><Preview icon={<LineChart />} title="Trace every forecast" text="Overlay model predictions against observed METAR values." /><Preview icon={<Table2 />} title="Inspect hourly details" text="Scan a compact time-by-model matrix or open the raw records." /></div></section>; }
function Preview({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <Card className="bg-card/70"><CardContent className="flex items-start gap-4"><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">{icon}</div><div><h3 className="font-medium">{title}</h3><p className="mt-1 text-sm leading-5 text-muted-foreground">{text}</p></div></CardContent></Card>; }
