"use client";

import { Check, ChevronDown, Moon, Play, RotateCcw, Sun, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FORECAST_MODELS, modelLabel, recommendedModels } from "@/lib/models";
import type { DisplayTimeZone, ForecastModelId, SearchValues } from "@/types/weather";

type Props = {
  values: SearchValues;
  selectedModels: ForecastModelId[];
  isDirty: boolean;
  isLoading: boolean;
  displayTimeZone: DisplayTimeZone;
  theme: "light" | "dark";
  onValuesChange: (values: SearchValues) => void;
  onModelsChange: (models: ForecastModelId[]) => void;
  onTimeZoneChange: (zone: DisplayTimeZone) => void;
  onThemeChange: (theme: "light" | "dark") => void;
  onCompare: () => void;
  onReset: () => void;
};

export function ComparisonToolbar(props: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const pickerPanel = useRef<HTMLElement>(null);
  const pickerTrigger = useRef<HTMLButtonElement>(null);
  const groups = useMemo(() => {
    const query = filter.trim().toLowerCase();
    const models = query
      ? FORECAST_MODELS.filter((model) => `${model.provider} ${model.label} ${model.scope}`.toLowerCase().includes(query))
      : FORECAST_MODELS;
    return Object.entries(Object.groupBy(models, (model) => model.provider));
  }, [filter]);

  useEffect(() => {
    if (!pickerOpen) return;
    const trigger = pickerTrigger.current;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPickerOpen(false);
      if (event.key === "Tab" && pickerPanel.current) {
        const focusable = Array.from(pickerPanel.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'));
        const first = focusable[0]; const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", close);
    return () => { window.removeEventListener("keydown", close); trigger?.focus(); };
  }, [pickerOpen]);

  const toggleModel = (model: ForecastModelId) => {
    if (props.selectedModels.includes(model)) {
      props.onModelsChange(props.selectedModels.filter((item) => item !== model));
    } else if (props.selectedModels.length < 6) {
      props.onModelsChange([...props.selectedModels, model]);
    }
  };

  return (
    <>
      <section className="sticky top-0 z-30 rounded-2xl border bg-background/95 p-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <div className="grid gap-3 md:grid-cols-[minmax(8rem,.8fr)_minmax(10rem,1fr)_minmax(10rem,1fr)_minmax(11rem,1.2fr)_auto] md:items-end">
          <div className="grid gap-1.5">
            <Label htmlFor="stationId">ICAO station</Label>
            <Input id="stationId" maxLength={4} value={props.values.stationId} onChange={(event) => props.onValuesChange({ ...props.values, stationId: event.target.value.toUpperCase() })} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="date">Verification date</Label>
            <Input id="date" type="date" value={props.values.date} onChange={(event) => props.onValuesChange({ ...props.values, date: event.target.value })} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="forecastLeadDays">Forecast made</Label>
            <Select value={String(props.values.forecastLeadDays)} onValueChange={(value) => value && props.onValuesChange({ ...props.values, forecastLeadDays: value })}>
              <SelectTrigger id="forecastLeadDays" className="w-full"><SelectValue>{(value) => Number(value) === 0 ? "Latest run" : `${Number(value) * 24} hours prior`}</SelectValue></SelectTrigger>
              <SelectContent>{Array.from({ length: 8 }, (_, day) => <SelectItem key={day} value={String(day)}>{day === 0 ? "Latest run" : `${day * 24} hours prior`}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label>Forecast models</Label>
            <Button ref={pickerTrigger} variant="outline" className="h-8 justify-between overflow-hidden" onClick={() => setPickerOpen(true)} aria-haspopup="dialog">
              <span className="truncate">{props.selectedModels.length ? `${props.selectedModels.length} selected · ${props.selectedModels.slice(0, 2).map(modelLabel).join(", ")}` : "Choose models"}</span>
              <ChevronDown />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button className="h-8 flex-1 md:flex-none" disabled={props.isLoading || props.selectedModels.length === 0} onClick={props.onCompare}>
              <Play /> {props.isLoading ? "Comparing" : "Compare"}
            </Button>
            <Button variant="outline" size="icon" aria-label="Reset comparison" onClick={props.onReset}><RotateCcw /></Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span>{props.isDirty ? <strong className="text-amber-700 dark:text-amber-400">Setup changed · run Compare to apply</strong> : "Setup matches the displayed comparison"}</span>
          <div className="flex items-center gap-2">
            <Select value={props.displayTimeZone} onValueChange={(value) => value && props.onTimeZoneChange(value as DisplayTimeZone)}>
              <SelectTrigger size="sm" aria-label="Display time zone"><SelectValue>{(value) => value === "UTC" ? "UTC" : "Local time"}</SelectValue></SelectTrigger>
              <SelectContent><SelectItem value="UTC">UTC</SelectItem><SelectItem value="local">Browser local</SelectItem></SelectContent>
            </Select>
            <Button variant="ghost" size="icon-sm" aria-label={`Use ${props.theme === "dark" ? "light" : "dark"} theme`} onClick={() => props.onThemeChange(props.theme === "dark" ? "light" : "dark")}>
              {props.theme === "dark" ? <Sun /> : <Moon />}
            </Button>
          </div>
        </div>
      </section>

      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setPickerOpen(false)}>
          <section ref={pickerPanel} role="dialog" aria-modal="true" aria-labelledby="model-picker-title" className="flex h-full w-full max-w-xl flex-col bg-background shadow-2xl">
            <header className="flex items-start justify-between gap-4 border-b p-5">
              <div><h2 id="model-picker-title" className="text-lg font-semibold">Choose forecast models</h2><p className="mt-1 text-sm text-muted-foreground">Select up to six models. Regional availability varies by station and forecast horizon.</p></div>
              <Button variant="ghost" size="icon" aria-label="Close model chooser" onClick={() => setPickerOpen(false)}><X /></Button>
            </header>
            <div className="flex items-center gap-2 border-b p-4">
              <Input autoFocus type="search" placeholder="Filter model, provider, or region" value={filter} onChange={(event) => setFilter(event.target.value)} />
              <Button variant="outline" onClick={() => props.onModelsChange(recommendedModels(String(props.values.stationId)))}>Recommended</Button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {groups.map(([provider, models]) => <fieldset key={provider}><legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{provider}</legend><div className="grid gap-2 sm:grid-cols-2">{models?.map((model) => {
                const checked = props.selectedModels.includes(model.id);
                const disabled = !checked && props.selectedModels.length >= 6;
                return <button type="button" key={model.id} disabled={disabled} onClick={() => toggleModel(model.id)} className="flex min-h-16 items-start gap-3 rounded-xl border p-3 text-left transition hover:border-primary/40 hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40" aria-pressed={checked}>
                  <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border ${checked ? "border-primary bg-primary text-primary-foreground" : ""}`}>{checked && <Check className="size-3.5" />}</span>
                  <span><span className="block text-sm font-medium">{model.label}</span><span className="text-xs text-muted-foreground">{model.scope}</span></span>
                </button>;
              })}</div></fieldset>)}
            </div>
            <footer className="flex items-center justify-between border-t p-4"><span className="text-sm"><strong>{props.selectedModels.length}</strong> of 6 selected</span><div className="flex gap-2"><Button variant="ghost" onClick={() => props.onModelsChange([])}>Clear</Button><Button onClick={() => setPickerOpen(false)}>Done</Button></div></footer>
          </section>
        </div>
      )}
    </>
  );
}
