import { NextResponse, type NextRequest } from "next/server";

import { buildAviationWeatherStationUrl } from "@/lib/aviationWeather";
import { searchSchema } from "@/lib/schemas";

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

  const response = await fetch(buildAviationWeatherStationUrl(parsed.data), {
    headers: {
      "User-Agent": "hrrr-metar-compare/0.1 (local MVP)",
    },
  });

  if (response.status === 204) {
    return NextResponse.json([]);
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `AviationWeather station request failed with ${response.status}.` },
      { status: response.status }
    );
  }

  const payload: unknown = await response.json();
  return NextResponse.json(payload);
}
