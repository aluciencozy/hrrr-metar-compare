# Data Sources

## Forecast Source: Open-Meteo Previous Runs API

Open-Meteo provides a free weather API that does not require an API key for normal usage.

For this app, Open-Meteo is used as the forecast source.

The model catalog mirrors every weather model listed by the Open-Meteo
Previous Runs API. One multi-model selection powers forecast rows, matched
comparisons, charts, error summaries, and rankings. It includes
automatic/seamless choices, global models, ensemble means, and regional models
such as HRRR, NAM, AROME, and ICON-D2.

Important notes:

- HRRR is available for U.S. locations.
- HRRR is a high-resolution rapid-refresh model.
- Open-Meteo combines NOAA GFS with high-resolution HRRR forecasts for supported locations.
- The app should request hourly forecast variables.

Potential hourly variables:

- temperature_2m
- dew_point_2m
- wind_speed_10m
- wind_direction_10m
- wind_gusts_10m
- pressure_msl
- surface_pressure
- visibility
- cloud_cover

The Previous Runs endpoint returns precipitation for the selected fixed lead
times. Although visibility exists in other Open-Meteo products, it is not
populated by Previous Runs for these models and is not requested.

## Observation Source: AviationWeather.gov METAR API

AviationWeather.gov provides a public Data API for aviation weather data, including METAR observations.

For this app, AviationWeather.gov is used as the actual observation source.

Relevant data:

- METARs
- Station identifiers
- Observation time
- Temperature
- Dew point
- Wind direction
- Wind speed
- Wind gust
- Visibility
- Altimeter
- Raw METAR text

The app should prefer structured JSON if available.

## API Key Requirements

The MVP should not require any API keys.

No secret environment variables should be needed for the first version.

## Data Source Limitations

Open-Meteo forecast data is model data at or near a coordinate.

METAR data is station-based observation data from a physical reporting station.

Therefore, the app should make clear that the comparison is between:

- model forecast for the station coordinate
- actual METAR observation at the station

The two data sources may use different units, field names, time formats, and reporting intervals.
