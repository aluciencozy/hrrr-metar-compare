import { NextResponse, type NextRequest } from "next/server";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const RATE_LIMIT_MAX_CLIENTS = 1_000;
const rateLimits = new Map<string, RateLimitEntry>();

// Best-effort burst protection for each warm server instance. The CDN cache is
// the primary upstream safeguard; distributed enforcement would require a
// shared store or a platform-level firewall rule.

function clientAddress(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export function enforceApiRateLimit(
  request: NextRequest,
  namespace: string
): NextResponse | undefined {
  const now = Date.now();

  const key = `${namespace}:${clientAddress(request)}`;
  const current = rateLimits.get(key);

  if (!current || current.resetAt <= now) {
    if (!current && rateLimits.size >= RATE_LIMIT_MAX_CLIENTS) {
      const oldestKey = rateLimits.keys().next().value;
      if (oldestKey) rateLimits.delete(oldestKey);
    }
    rateLimits.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return;
  }

  current.count += 1;

  if (current.count <= RATE_LIMIT_MAX_REQUESTS) {
    return;
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((current.resetAt - now) / 1_000)
  );

  return NextResponse.json(
    {
      error: "Too many weather requests. Please wait a moment and try again.",
    },
    {
      status: 429,
      headers: {
        "Cache-Control": "private, no-store",
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}

export function upstreamRateLimitResponse(response: Response) {
  const retryAfter = response.headers.get("retry-after") ?? "60";

  return NextResponse.json(
    {
      error:
        "The AviationWeather service is receiving too many requests. Please try again shortly.",
    },
    {
      status: 429,
      headers: {
        "Cache-Control": "private, no-store",
        "Retry-After": retryAfter,
      },
    }
  );
}
