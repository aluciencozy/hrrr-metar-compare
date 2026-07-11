import { NextResponse, type NextRequest } from "next/server";

import { buildAviationWeatherMetarUrl } from "@/lib/aviationWeather";
import {
  enforceApiRateLimit,
  upstreamRateLimitResponse,
} from "@/lib/apiProtection";
import { searchSchema } from "@/lib/schemas";

const CURRENT_METAR_CACHE_SECONDS = 60;
const HISTORICAL_METAR_CACHE_SECONDS = 86_400;

function currentUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

function metarCacheControl(cacheSeconds: number) {
  const staleWhileRevalidate =
    cacheSeconds === CURRENT_METAR_CACHE_SECONDS
      ? CURRENT_METAR_CACHE_SECONDS
      : cacheSeconds * 5;
  return `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${staleWhileRevalidate}`;
}

export async function GET(request: NextRequest) {
  const parsed = searchSchema
    .pick({ stationId: true, date: true })
    .safeParse({
      stationId: request.nextUrl.searchParams.get("stationId"),
      date: request.nextUrl.searchParams.get("date"),
    });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid METAR request." },
      { status: 400 }
    );
  }

  const rateLimitResponse = enforceApiRateLimit(request, "metars");
  if (rateLimitResponse) return rateLimitResponse;

  const cacheSeconds =
    parsed.data.date < currentUtcDate()
      ? HISTORICAL_METAR_CACHE_SECONDS
      : CURRENT_METAR_CACHE_SECONDS;
  const response = await fetch(buildAviationWeatherMetarUrl(parsed.data), {
    headers: {
      "User-Agent": "forecast-metar-compare/0.1",
    },
    next: { revalidate: cacheSeconds },
  });

  if (response.status === 429) {
    return upstreamRateLimitResponse(response);
  }

  if (response.status === 204) {
    return NextResponse.json([], {
      headers: {
        "Cache-Control": metarCacheControl(cacheSeconds),
      },
    });
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `AviationWeather request failed with ${response.status}.` },
      { status: response.status }
    );
  }

  const payload: unknown = await response.json();
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": metarCacheControl(cacheSeconds),
    },
  });
}
