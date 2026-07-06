# Development Plan

## Phase 1: Project Setup

- Initialize Next.js project
- Install shadcn/ui
- Install Recharts
- Create documentation files
- Create basic page layout

## Phase 2: Static UI

- Build the input form
- Build empty result sections
- Add example station defaults
- Add loading and error states

## Phase 3: Open-Meteo Integration

- Create Open-Meteo fetch function
- Fetch hourly forecast data
- Normalize forecast data into internal ForecastRow objects
- Display forecast table

## Phase 4: AviationWeather METAR Integration

- Create AviationWeather fetch function
- Fetch METAR observations for station/date
- Normalize METAR data into internal MetarRow objects
- Display METAR table

## Phase 5: Comparison Logic

- Match METAR rows to nearest forecast hour
- Calculate errors
- Display comparison table
- Display summary cards

## Phase 6: Charts

- Add temperature forecast vs actual chart
- Add wind speed forecast vs actual chart

## Phase 7: Cleanup

- Improve responsive layout
- Improve error handling
- Add README
- Confirm Vercel deployment works

## Phase 8: Optional Later Improvements

- Add station lookup
- Add nearest station search
- Add saved station presets
- Add historical forecast run support
- Add database-backed history
