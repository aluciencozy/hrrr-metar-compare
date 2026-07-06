# UI Spec

## Page Layout

The MVP is a single-page app.

Recommended layout:

1. Header
2. Search/input card
3. Status/error area
4. Summary cards
5. Comparison table
6. Forecast table
7. METAR table
8. Chart section

## Input Card

Fields:

- ICAO station code
- Latitude
- Longitude
- Date

Buttons:

- Compare Weather
- Reset

Default example values:

- Station: KMCO
- Latitude: 28.4294
- Longitude: -81.3090

## Summary Cards

Show:

- Number of forecast rows
- Number of METAR observations
- Number of matched comparison rows
- Average temperature error
- Average wind speed error
- Average wind direction error

Only show a metric if data exists.

## Comparison Table

Columns:

- Observation time UTC
- Matched forecast time UTC
- Temperature forecast
- Temperature actual
- Temperature error
- Dew point forecast
- Dew point actual
- Dew point error
- Wind speed forecast
- Wind speed actual
- Wind speed error
- Wind direction forecast
- Wind direction actual
- Wind direction error

The table may be horizontally scrollable.

## Forecast Table

Displays raw normalized forecast rows.

## METAR Table

Displays raw normalized METAR rows.

Include the raw METAR string when available.

## Chart Section

Initial chart ideas:

- Temperature forecast vs actual
- Wind speed forecast vs actual

Use Recharts.

Charts are optional for the first working version but should be planned.

```

```
