# Objective

Build the MVP described in the docs folder for the Forecast Model vs METAR Comparison App.

This is a frontend-first Next.js MVP. Do not overbuild it.

## Core Requirements

Read and follow all files in the `docs/` directory before implementing.

The app should allow a user to enter:

- ICAO station code
- latitude
- longitude
- date

The app should fetch:

- HRRR/GFS forecast data from Open-Meteo using latitude/longitude
- METAR observations from AviationWeather.gov using the ICAO station code

The app should normalize both datasets, match METAR observations to the nearest forecast hour, calculate simple errors, and display the results.

## Stack

Use the existing project stack:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Zod
- date-fns

## Important Constraints

Do NOT add:

- database
- Supabase
- Prisma
- Drizzle
- authentication
- cron jobs
- background jobs
- queues
- Docker
- paid APIs
- Windy integration
- scraping
- unnecessary backend complexity

Only add lightweight Next.js route handlers if direct browser fetches have CORS issues or if normalization is cleaner server-side.

No API keys should be required.

## Implementation Expectations

Implement the MVP in small, clean steps.

Expected modules:

- `src/lib/openMeteo.ts`
- `src/lib/aviationWeather.ts`
- `src/lib/normalize.ts`
- `src/lib/compare.ts`
- `src/lib/units.ts`
- `src/lib/time.ts`
- `src/lib/schemas.ts`
- `src/types/weather.ts`

Expected components:

- `SearchForm`
- `ForecastTable`
- `MetarTable`
- `ComparisonTable`
- `ErrorSummaryCards`
- `WeatherChart`

The UI should be clean, readable, and simple.

Use shadcn cards, tables, buttons, inputs, alerts, badges, and tabs where appropriate.

## Data/Weather Logic

Prioritize comparing:

- temperature
- dew point
- wind speed
- wind gust
- wind direction
- pressure if cleanly available

Do not prioritize complicated aviation categories yet:

- clouds
- ceiling
- flight category
- present weather
- thunderstorms
- precipitation type

For time matching:

- Match each METAR observation to the nearest forecast hour.
- Only create a comparison row if the forecast time is within 30 minutes of the METAR observation time.
- Display both observation time and matched forecast time.

For wind direction:

- Use circular angular error.
- Example: 350° vs 10° should be 20° error, not 340°.

## UX Requirements

The page should include:

1. Header/title
2. Input form
3. Loading state
4. Error state
5. Summary cards
6. Comparison table
7. Forecast table
8. METAR table
9. At least one useful chart if data exists

Use default example values:

- Station: KMCO
- Latitude: 28.4294
- Longitude: -81.3090

## Validation

Before finishing, run:

```bash
npm run lint
npm run build
```

Fix all TypeScript, lint, and build errors.

If tests are added, run them too.

## Documentation

Update the README with:

- how to run the app
- what the app does
- example station/coordinates
- note that no API keys are required
- known limitations

## Completion Criteria

Stop when:

- the app runs locally
- the form works
- both APIs are integrated or safely proxied
- forecast data displays
- METAR data displays
- comparison rows display
- summary metrics display
- build passes
- README is updated

Do not continue adding future features after the MVP is working.
