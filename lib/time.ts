import { differenceInMinutes, parseISO } from "date-fns";

export function minutesBetweenUtc(leftIso: string, rightIso: string) {
  return Math.abs(differenceInMinutes(parseISO(leftIso), parseISO(rightIso)));
}

export function formatUtcForDisplay(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(value));
}
