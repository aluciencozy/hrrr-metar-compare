# HRRR vs METAR Weather Comparison App

A frontend-first Next.js MVP for comparing Open-Meteo HRRR/GFS forecast data against AviationWeather.gov METAR observations for a selected airport station and date.

## What it does

- Accepts an ICAO station code, latitude, longitude, and date.
- Fetches hourly forecast data from Open-Meteo using the selected coordinates.
- Fetches METAR observations from AviationWeather.gov using a lightweight Next.js proxy.
- Normalizes both datasets into shared weather rows.
- Matches each METAR observation to the nearest forecast hour when it is within 30 minutes.
- Displays summary metrics, comparison rows, forecast rows, METAR rows, and a temperature chart.

## Example search

The app defaults to Orlando International Airport:

```txt
Station: KMCO
Latitude: 28.4294
Longitude: -81.3090
```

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

- Open-Meteo forecast values are model estimates for the entered coordinates, while METAR values are station observations.
- The MVP compares valid forecast times to observation times only; it does not perform formal lead-time verification by model initialization run.
- METAR reports can omit values such as gusts, pressure, or numeric wind direction, so some comparison fields may be blank.
- AviationWeather.gov does not allow browser cross-origin requests, so METAR data is fetched through the local `/api/metars` route handler.
- The app does not store comparisons, authenticate users, or run background jobs.

## Project docs

Detailed MVP notes are in the `docs/` folder.
