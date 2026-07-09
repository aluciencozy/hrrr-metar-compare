"use client";

import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FORECAST_MODELS, modelLabel } from "@/lib/models";
import type { SearchValues } from "@/types/weather";

type SearchFormProps = {
  defaultValues: SearchValues;
  isLoading?: boolean;
  onSubmit: (values: SearchValues) => void;
};

export function SearchForm({
  defaultValues,
  isLoading = false,
  onSubmit,
}: SearchFormProps) {
  const [values, setValues] = useState(defaultValues);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Compare forecast against METAR observations</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto] xl:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(values);
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="stationId">ICAO station</Label>
            <Input
              id="stationId"
              value={values.stationId}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  stationId: event.target.value.toUpperCase(),
                }))
              }
              maxLength={4}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={values.date}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  date: event.target.value,
                }))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="model">Forecast model</Label>
            <Select
              value={values.model}
              onValueChange={(value) =>
                value &&
                setValues((current) => ({
                  ...current,
                  model: value as SearchValues["model"],
                }))
              }
            >
              <SelectTrigger id="model" className="w-full">
                <SelectValue>
                  {(value) => modelLabel(value as SearchValues["model"])}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start">
                {FORECAST_MODELS.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.provider} · {model.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="forecastLeadDays">Forecast made</Label>
            <Select
              value={String(values.forecastLeadDays)}
              onValueChange={(value) =>
                value &&
                setValues((current) => ({
                  ...current,
                  forecastLeadDays: value,
                }))
              }
            >
              <SelectTrigger id="forecastLeadDays" className="w-full">
                <SelectValue>
                  {(value) =>
                    Number(value) === 0
                      ? "Latest run"
                      : `${Number(value) * 24} hours prior`
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start">
                <SelectItem value="0">Latest run</SelectItem>
                <SelectItem value="1">24 hours prior</SelectItem>
                <SelectItem value="2">48 hours prior</SelectItem>
                <SelectItem value="3">72 hours prior</SelectItem>
                <SelectItem value="4">96 hours prior</SelectItem>
                <SelectItem value="5">120 hours prior</SelectItem>
                <SelectItem value="6">144 hours prior</SelectItem>
                <SelectItem value="7">168 hours prior</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isLoading}>
              <Search />
              {isLoading ? "Loading" : "Compare"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Reset example values"
              onClick={() => {
                setValues(defaultValues);
                onSubmit(defaultValues);
              }}
              disabled={isLoading}
            >
              <RotateCcw />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
