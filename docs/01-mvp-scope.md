# MVP Scope

## MVP Goal

Build a single-page web application that fetches forecast data and METAR observation data for a selected station/day and displays a simple side-by-side comparison.

## User Inputs

The MVP should accept:

- ICAO station code, such as KMCO, KJAX, KCOF, KTPA
- latitude
- longitude
- date, defaulting to today

The ICAO station code is used for METAR observations.

Latitude and longitude are used for Open-Meteo forecast data.

## MVP Outputs

The app should display:

1. Forecast data table
2. METAR observation table
3. Comparison table
4. Simple error values
5. Optional chart of predicted vs actual values

## Variables to Compare in MVP

Prioritize these variables:

- temperature
- dew point
- wind speed
- wind gust
- wind direction
- pressure / altimeter, if units can be normalized cleanly

Do not prioritize these in the first version:

- cloud layers
- ceiling
- visibility
- flight category
- present weather
- precipitation type
- thunderstorms

Those are important but more domain-specific.

## Explicit Non-Goals

The MVP will not:

- store data in a database
- create user accounts
- run scheduled jobs
- permanently save past comparisons
- compare multiple model initialization runs
- claim formal forecast skill verification
- scrape Windy
- use a Windy Premium account
- require a paid API

## Future Features

Possible later features:

- station lookup by ICAO code
- nearest METAR station search
- saved comparisons
- historical forecast verification
- model run selection
- lead-time scoring
- multi-station dashboard
- database-backed history
