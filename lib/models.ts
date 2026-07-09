import type { ForecastModelId } from "@/types/weather";

export const FORECAST_MODELS: {
  id: ForecastModelId;
  label: string;
  description: string;
}[] = [
  {
    id: "ecmwf_ifs025",
    label: "ECMWF IFS",
    description: "Global medium-range model (0.25°)",
  },
  {
    id: "gfs_global",
    label: "GFS",
    description: "NOAA global model",
  },
  {
    id: "icon_global",
    label: "ICON",
    description: "DWD global model",
  },
  {
    id: "ncep_nam_conus",
    label: "NAM",
    description: "NOAA regional model for North America",
  },
];

export function modelLabel(model: ForecastModelId) {
  return FORECAST_MODELS.find((candidate) => candidate.id === model)?.label ?? model;
}
