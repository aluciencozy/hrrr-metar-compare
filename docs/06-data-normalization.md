# Data Normalization

The two APIs will not return identical field names, units, or time formats.

The app should normalize external API responses into internal objects before comparison.

## Internal Forecast Row

```ts
type ForecastRow = {
  source: "open-meteo";
  model: "hrrr" | "gfs-hrrr" | string;
  timeUtc: string;
  temperatureC?: number;
  dewPointC?: number;
  windSpeedKt?: number;
  windGustKt?: number;
  windDirectionDeg?: number;
  pressureHpa?: number;
  visibilityM?: number;
  raw: unknown;
};
```

Internal METAR Row

```ts
type MetarRow = {
  source: "aviationweather";
  stationId: string;
  observationTimeUtc: string;
  rawText?: string;
  temperatureC?: number;
  dewPointC?: number;
  windSpeedKt?: number;
  windGustKt?: number;
  windDirectionDeg?: number;
  altimeterInHg?: number;
  pressureHpa?: number;
  visibilitySm?: number;
  raw: unknown;
};
```

Internal Comparison Row

```ts
type ComparisonRow = {
  stationId: string;
  observationTimeUtc: string;
  forecastTimeUtc: string;
  timeDeltaMinutes: number;

  forecast: ForecastRow;
  observation: MetarRow;

  errors: {
    temperatureC?: number;
    dewPointC?: number;
    windSpeedKt?: number;
    windGustKt?: number;
    windDirectionDeg?: number;
    pressureHpa?: number;
  };
};
```

Unit Rules

Use these internal units:

temperature: Celsius
dew point: Celsius
wind speed: knots
wind gust: knots
wind direction: degrees
pressure: hPa
visibility: meters or statute miles, but be explicit
Unit Conversion Notes

Open-Meteo may support unit parameters for wind speed and temperature.

Prefer requesting units as close to METAR units as possible.

METAR wind speed is typically in knots.

METAR altimeter is commonly reported in inches of mercury in U.S. reports.

If comparing pressure, convert to one shared unit before calculating errors.
