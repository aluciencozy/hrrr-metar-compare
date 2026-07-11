import { NextResponse, type NextRequest } from "next/server";

import { buildAviationWeatherStationUrl } from "@/lib/aviationWeather";
import {
  enforceApiRateLimit,
  upstreamRateLimitResponse,
} from "@/lib/apiProtection";
import { searchSchema } from "@/lib/schemas";

const STATION_CACHE_SECONDS = 86_400;

export async function GET(request: NextRequest) {
  const parsed = searchSchema.pick({ stationId: true }).safeParse({
    stationId: request.nextUrl.searchParams.get("stationId"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid station request." },
      { status: 400 }
    );
  }

  const rateLimitResponse = enforceApiRateLimit(request, "station");
  if (rateLimitResponse) return rateLimitResponse;

  const response = await fetch(buildAviationWeatherStationUrl(parsed.data), {
    headers: {
      "User-Agent": "forecast-metar-compare/0.1",
    },
    next: { revalidate: STATION_CACHE_SECONDS },
  });

  if (response.status === 429) {
    return upstreamRateLimitResponse(response);
  }

  if (response.status === 204) {
    return NextResponse.json([], {
      headers: {
        "Cache-Control":
          "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `AviationWeather station request failed with ${response.status}.` },
      { status: response.status }
    );
  }

  const payload: unknown = await response.json();
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control":
        "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
