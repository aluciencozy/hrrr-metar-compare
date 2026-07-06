"use client";

import { RotateCcw, Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
          className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_1fr_auto] md:items-end"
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
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              type="number"
              step="0.0001"
              value={values.latitude}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  latitude: Number(event.target.value),
                }))
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              type="number"
              step="0.0001"
              value={values.longitude}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  longitude: Number(event.target.value),
                }))
              }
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
