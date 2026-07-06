# Architecture

## Recommended MVP Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Zod
- date-fns

## Hosting

The app should be deployable to Vercel.

## Backend

The MVP should avoid a full backend.

However, if CORS issues occur when calling external APIs from the browser, the app may use simple Next.js route handlers as API proxies.

Possible route handlers:

- `/api/open-meteo`
- `/api/metars`

These route handlers should only proxy and normalize data.

They should not store anything.

## Database

No database for MVP.

Do not add Supabase, Prisma, Drizzle, or any persistence layer in the MVP.

## Authentication

No authentication for MVP.

## Environment Variables

No environment variables are expected for MVP because the selected APIs do not require private keys.

If future APIs require keys, use `.env.local`.

## Proposed Folder Structure

```txt
src/
  app/
    page.tsx
    api/
      open-meteo/
        route.ts
      metars/
        route.ts
  components/
    SearchForm.tsx
    ForecastTable.tsx
    MetarTable.tsx
    ComparisonTable.tsx
    ErrorSummaryCards.tsx
    WeatherChart.tsx
  lib/
    openMeteo.ts
    aviationWeather.ts
    normalize.ts
    compare.ts
    units.ts
    time.ts
    schemas.ts
  types/
    weather.ts
docs/
  00-project-overview.md
  01-mvp-scope.md
  02-data-sources.md
  03-domain-primer.md
  04-architecture.md
  05-ui-spec.md
  06-data-normalization.md
  07-comparison-methodology.md
  08-error-handling.md
  09-development-plan.md
```

Data Flow
User enters station code, latitude, longitude, and date.
App fetches forecast data from Open-Meteo.
App fetches METAR observations from AviationWeather.gov.
App normalizes both datasets into internal TypeScript objects.
App matches METAR observations to forecast hours.
App calculates errors.
App displays results in tables and charts.
