import { differenceInMinutes, parseISO } from "date-fns";
import type { DisplayTimeZone } from "@/types/weather";

export const DEFAULT_DISPLAY_TIME_ZONE: DisplayTimeZone = "America/New_York";

export function displayTimeZoneLabel(timeZone: DisplayTimeZone) {
  return timeZone === "UTC" ? "UTC" : "EDT";
}

export function minutesBetweenUtc(leftIso: string, rightIso: string) {
  return Math.abs(differenceInMinutes(parseISO(leftIso), parseISO(rightIso)));
}

export function formatTimeForDisplay(
  value: string,
  timeZone: DisplayTimeZone = DEFAULT_DISPLAY_TIME_ZONE
) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(value));
}
