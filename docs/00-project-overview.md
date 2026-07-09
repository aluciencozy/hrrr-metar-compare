# Forecast Model vs METAR Weather Comparison App

## Purpose

This application compares weather model forecast data against real-world aviation weather observations.

The forecast source is Open-Meteo's Previous Runs API. The observation source
is AviationWeather.gov's METAR Data API.

The app is designed for a weather student who wants a simple way to inspect
how close any available forecast model is to actual METAR observations for a
selected airport station and day.

## Target User

The target user is a weather student or aviation/weather hobbyist who understands basic weather concepts but wants a simple web interface for comparing model output with actual observations.

## Core Idea

The user enters an ICAO station code and coordinates.

The app fetches:

1. User-selected forecast model data from Open-Meteo using latitude and longitude.
2. METAR observations from AviationWeather.gov using the ICAO station code.

The app then displays both datasets and compares overlapping values such as temperature, dew point, wind speed, wind gust, wind direction, and pressure.

## Current MVP Philosophy

This is intentionally a simple frontend-first MVP.

The app does not require:

- user accounts
- database storage
- background jobs
- scheduled ingestion
- long-term historical tracking
- formal forecast verification by model initialization time

Those features may be added later if needed.
