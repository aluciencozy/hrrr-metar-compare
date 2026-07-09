# Domain Primer

This file explains weather concepts for the developer.

## HRRR

HRRR stands for High-Resolution Rapid Refresh.

It is a weather forecast model used for short-term forecasting.

HRRR is one of many selectable forecast models in this app. The selected
model represents the forecast side of the primary comparison, while the
optional ranking can compare multiple models against the same observations.

## METAR

METAR is an aviation weather observation report.

It is usually reported by airports or weather stations.

For this app, METAR represents the actual observed weather.

## ICAO Station Code

An ICAO station code identifies an aviation weather station or airport.

Examples:

- KMCO = Orlando International Airport
- KJAX = Jacksonville International Airport
- KTPA = Tampa International Airport
- KCOF = Patrick Space Force Base

The MVP should use ICAO station code as the primary station identifier.

## Forecast Time

Forecast time is the time a model value is valid for.

Example:

A forecast value for 18:00 UTC means the model predicts the weather at 18:00 UTC.

## Observation Time

Observation time is the time a METAR report was observed.

Example:

A METAR at 18:53 UTC reports actual conditions observed around 18:53 UTC.

## Valid Time Matching

Forecasts are usually hourly.

METARs may be hourly but are often reported at times like :53 past the hour.

For the MVP, compare each METAR to the nearest forecast hour.

Example:

A METAR observed at 18:53 UTC can be compared to the 19:00 forecast hour or the 18:00 forecast hour depending on the chosen matching rule.

The MVP should document and display the matching rule.

Recommended MVP rule:

Match each METAR observation to the nearest forecast hour if it is within 30 minutes.

## Lead Time

Lead time means how far ahead a forecast was made.

The MVP does not need formal lead-time analysis.

Future versions may compare model runs by lead time.
