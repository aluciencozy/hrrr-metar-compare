# Forecast Model vs METAR Comparison App

A frontend-first Next.js app for comparing any Open-Meteo Previous Runs
forecast model against AviationWeather.gov METAR observations for a selected
airport station and date.

## What it does

- Accepts an ICAO station code, date, forecast model, and lead-time selection.
- Lets the user render the page with any weather model exposed by Open-Meteo
  Previous Runs, including HRRR, GFS, ECMWF, ICON, NAM, and regional models.
- Optionally fetches any combination of the available models and ranks their
  errors against the same METAR observations.
- Looks up station metadata and coordinates from AviationWeather.gov.
- Fetches hourly previous-run forecast data from Open-Meteo using the station coordinates.
- Fetches METAR observations from AviationWeather.gov using lightweight Next.js proxies.
- Normalizes both datasets into shared weather rows.
- Matches each METAR observation to the nearest forecast hour when it is within 30 minutes.
- Displays forecast precipitation and observed METAR visibility alongside the
  existing weather variables.
- Displays summary metrics, comparison rows, forecast rows, METAR rows, and a temperature chart.
- Lets users switch displayed table and chart times between Eastern time and UTC.

## Example search

The app defaults to Orlando International Airport:

```txt
Station: KMCO
Date: today's local date
Forecast made: 24 hours prior
```

Use the model selector to choose the model that drives the page. The optional
model ranking starts with no models selected; search or browse the provider
groups and choose two or more before running a comparison. Use the forecast
selector to compare the latest Open-Meteo run or forecasts made 24 to 168 hours
before the selected date.

## Run locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Next.js, usually:

```txt
http://localhost:3000
```

Build for production:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

## API keys

No API keys, paid accounts, or secret environment variables are required for the MVP.

## Known limitations

- Open-Meteo forecast values are model estimates for station coordinates returned by AviationWeather.gov, while METAR values are station observations.
- The app compares valid forecast times to observation times for the selected previous-run lead time; it does not verify model initialization metadata beyond the Open-Meteo previous-run variable selected.
- Open-Meteo Previous Runs supplies precipitation but not forecast visibility.
  Visibility is therefore displayed from METAR observations only.
- Regional models such as HRRR, NAM, ICON-D2, and AROME may return no data
  outside their domains or beyond their forecast horizons. Unavailable models
  are skipped when ranking and reported to the user.
- METAR reports can omit values such as gusts, pressure, or numeric wind direction, so some comparison fields may be blank.
- AviationWeather.gov does not allow browser cross-origin requests, so METAR and station metadata are fetched through local `/api/metars` and `/api/station` route handlers.
- The app does not store comparisons, authenticate users, or run background jobs.

## Project docs

Detailed MVP notes are in the `docs/` folder.
