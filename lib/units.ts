export function metersPerSecondToKnots(value: number) {
  return value * 1.9438444924406;
}

export function kilometersPerHourToKnots(value: number) {
  return value * 0.53995680345572;
}

export function milesPerHourToKnots(value: number) {
  return value * 0.86897624190065;
}

export function inchesMercuryToHectopascals(value: number) {
  return value * 33.863886666667;
}

export function roundTo(value: number, places = 1) {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
}
