# Error Handling

## User Input Errors

Handle:

- missing ICAO station code
- invalid ICAO station code format
- missing latitude
- missing longitude
- invalid latitude
- invalid longitude
- missing date

## API Errors

Handle:

- Open-Meteo request failure
- AviationWeather request failure
- no forecast data found
- no METAR data found
- malformed API response
- CORS failure
- network timeout

## Empty Data States

Show clear messages for:

- no METAR observations for the selected station/date
- no forecast rows for the selected location/date
- data fetched successfully but no matching times found

## Display Philosophy

Do not crash the page.

Show user-friendly errors in an alert/card.

Also log developer details to the console in development mode.

## CORS Strategy

First attempt direct client-side fetches.

If CORS blocks browser requests, use Next.js route handlers as lightweight server-side proxies.

The route handlers should not require a database.
