# Forecast Model vs METAR

An interactive weather-analysis workspace for comparing historical model forecasts with observed airport METAR conditions.

Choose an ICAO station, verification date, forecast lead time, and up to six Open-Meteo models. The app retrieves the corresponding forecasts and AviationWeather.gov observations, matches them by valid time, and ranks the models by error.

## Use the app

Open **[Forecast Model vs METAR](https://forecast-metar-compare.vercel.app)** in your browser. No installation, account, API key, or configuration is required.

Enter an ICAO airport code, choose the date and forecast lead time, select up to six models, and run the comparison.

## Features

- Compare up to six global or regional forecast models at once.
- Start with recommended U.S. or global model sets, then search the full model catalog.
- Rank models by overall normalized error or an individual weather variable.
- Explore temperature, dew point, wind, gusts, direction, and pressure through trend charts and an hourly comparison matrix.
- Inspect normalized forecast rows and raw METAR observations when deeper detail is needed.
- Share a comparison through its URL, including station, date, lead time, selected models, and active result view.
- Switch between UTC and browser-local timestamps.
- Use system-aware light and dark themes.
- Keep the last successful result visible while a new comparison loads or fails.

The interface is designed for desktop and tablet analysis and remains functional on mobile through responsive controls and horizontally scrollable data views.

## How comparison works

The app looks up station coordinates through AviationWeather.gov, requests hourly previous-run forecasts from Open-Meteo, and fetches METAR observations for the selected day. Each observation is paired with the nearest forecast hour when they are within 30 minutes.

For each available variable, the app calculates mean absolute error. The overall ranking normalizes those errors before averaging them so variables with different units can contribute to one score. Lower scores are better.

This is a practical side-by-side comparison, not formal forecast-skill verification.

## Data sources

- [Open-Meteo Previous Runs API](https://open-meteo.com/en/docs/previous-runs-api) for model forecasts
- [AviationWeather.gov Data API](https://aviationweather.gov/data/api/) for station metadata and METAR observations

No API keys, paid accounts, database, or environment secrets are required. Local Next.js route handlers proxy AviationWeather.gov requests because that service does not allow direct browser cross-origin requests.

## Local development

Running the app locally is only necessary when contributing or modifying the project. It requires a current Node.js release compatible with Next.js 16 and npm.

```bash
npm install
npm run dev
```

Open the local URL shown by Next.js, usually `http://localhost:3000`.

Available checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Known limitations

- Model values represent the station coordinates, while METAR values are point observations at the airport.
- Regional models may return no data outside their coverage area or forecast horizon. The app skips unavailable models and identifies them in the result notice.
- METAR reports can omit gusts, pressure, or numeric wind direction, so some metrics may be unavailable.
- Open-Meteo supplies forecast precipitation but not forecast visibility; visibility is available only from METAR observations.
- Comparisons are not stored, and the app has no user accounts or scheduled jobs.

## Technology

Next.js 16, React 19, TypeScript, Tailwind CSS, Base UI/shadcn components, Recharts, and Zod.
