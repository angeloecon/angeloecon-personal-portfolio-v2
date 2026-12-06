export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function computeEquirectangularXScale(normalizedV: number): number {
  const v = clamp(normalizedV, 0.05, 0.95);
  const latitudeRad = (0.5 - v) * Math.PI;
  return Number((1 / Math.max(Math.cos(latitudeRad), 0.35)).toFixed(4));
}
