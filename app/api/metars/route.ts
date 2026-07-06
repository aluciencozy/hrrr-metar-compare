import { NextResponse, type NextRequest } from "next/server";

import { buildAviationWeatherMetarUrl } from "@/lib/aviationWeather";
import { searchSchema } from "@/lib/schemas";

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

  const response = await fetch(buildAviationWeatherMetarUrl(parsed.data), {
    headers: {
      "User-Agent": "hrrr-metar-compare/0.1 (local MVP)",
    },
  });

  if (response.status === 204) {
    return NextResponse.json([]);
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `AviationWeather request failed with ${response.status}.` },
      { status: response.status }
    );
  }

  const payload: unknown = await response.json();
  return NextResponse.json(payload);
}
