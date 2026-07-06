# HRRR vs METAR Weather Comparison App

A simple Next.js app for comparing Open-Meteo HRRR forecast data against AviationWeather.gov METAR observations.

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Zod
- date-fns

## MVP

The user enters:

- ICAO station code
- latitude
- longitude
- date

The app fetches:

- HRRR/GFS forecast data from Open-Meteo
- METAR observations from AviationWeather.gov

The app displays:

- forecast data
- METAR observations
- matched comparison rows
- simple forecast error metrics

## Development

```bash
npm install
npm run dev
```

## Documentation

Project specs are in the docs/ folder.

---

## Do not add these yet

For current version, do **not** add:

```txt
Supabase
Prisma
Drizzle
Postgres
Auth.js
NextAuth
background jobs
cron jobs
Redis
queues
Docker
server actions for everything
```
