# Comparison Methodology

## Goal

Compare forecast values from Open-Meteo against actual METAR observations from AviationWeather.gov.

## Time Matching Rule

For the MVP, match each METAR observation to the nearest forecast hour.

Only match if the forecast time is within 30 minutes of the METAR observation time.

Example:

- METAR: 18:53 UTC
- Forecast candidates: 18:00 UTC and 19:00 UTC
- Nearest is 19:00 UTC
- Difference is 7 minutes
- Use 19:00 UTC forecast

If no forecast time is within 30 minutes, do not create a comparison row.

## Error Calculations

### Temperature Error

```txt
absolute_error = abs(forecast_temperature_c - observed_temperature_c)
Dew Point Error
absolute_error = abs(forecast_dew_point_c - observed_dew_point_c)
Wind Speed Error
absolute_error = abs(forecast_wind_speed_kt - observed_wind_speed_kt)
Wind Gust Error
absolute_error = abs(forecast_wind_gust_kt - observed_wind_gust_kt)
Wind Direction Error

Wind direction is circular.

Use the smaller angular difference.

raw_difference = abs(forecast_direction - observed_direction)
circular_error = min(raw_difference, 360 - raw_difference)

Example:

Forecast: 350 degrees
Actual: 10 degrees
Error: 20 degrees, not 340 degrees
Pressure Error

Convert both values to hPa first.

absolute_error = abs(forecast_pressure_hpa - observed_pressure_hpa)
Summary Metrics

For each variable, calculate:

count
mean absolute error
max absolute error

Do not create a single overall grade in the MVP unless requested later.
```

## Multi-model ranking

Every selected model is matched independently to the same METAR observations
using the rule above. When at least two models return comparable data, the page
automatically ranks them.

The score is the average normalized mean absolute error across available
temperature (5 C), dew point (5 C), wind speed (10 kt), wind gust (10 kt),
wind direction (180 degrees), and pressure (10 hPa) metrics. Lower is better.
The interface reports observation and metric counts so users can judge the
strength of a ranking.

Precipitation is displayed but not scored because the METAR JSON response does
not provide a directly comparable hourly precipitation amount. Visibility is
displayed from METAR observations but not scored because the Open-Meteo
Previous Runs endpoint does not provide historical forecast visibility.
