import type { MoonCraterSpec, MoonSparkleSpec } from '@/types/GlobalTypes';

export const CELESTIAL_TEX_WIDTH = 1024;
export const CELESTIAL_TEX_HEIGHT = 512;
export const SUN_TEXTURE_SEED = 20261206;
export const CELESTIAL_SPIN_DURATION_SEC = 150;

export const MOON_CRATER_PALETTES = {
  light: { body: '#DFDDDD', shadow: '#C2C0BF', rim: 'rgba(255, 255, 255, 0.55)' },
  mid: { body: '#CECCCC', shadow: '#B0AEAD', rim: 'rgba(250, 249, 248, 0.42)' },
  deep: { body: '#C2C0BF', shadow: '#A3A1A0', rim: 'rgba(246, 245, 244, 0.34)' },
} as const;

export const MOON_CRATERS: readonly MoonCraterSpec[] = [
  { u: 0.24, v: 0.38, radius: 22, tone: 'light' },
  { u: 0.23, v: 0.53, radius: 11, tone: 'light' },
  { u: 0.33, v: 0.70, radius: 32, tone: 'mid' },
  { u: 0.35, v: 0.42, radius: 10, tone: 'mid' },
  { u: 0.30, v: 0.21, radius: 10, tone: 'light' },
  { u: 0.39, v: 0.26, radius: 8, tone: 'light' },
  { u: 0.44, v: 0.51, radius: 10, tone: 'mid' },
  { u: 0.46, v: 0.67, radius: 13, tone: 'deep' },
  { u: 0.38, v: 0.81, radius: 13, tone: 'deep' },
  { u: 0.29, v: 0.80, radius: 8, tone: 'mid' },
  { u: 0.19, v: 0.71, radius: 5, tone: 'mid' },
  { u: 0.43, v: 0.34, radius: 5, tone: 'light' },
  { u: 0.58, v: 0.37, radius: 25, tone: 'light' },
  { u: 0.66, v: 0.55, radius: 14, tone: 'mid' },
  { u: 0.74, v: 0.68, radius: 29, tone: 'mid' },
  { u: 0.71, v: 0.31, radius: 11, tone: 'light' },
  { u: 0.81, v: 0.44, radius: 18, tone: 'mid' },
  { u: 0.85, v: 0.25, radius: 9, tone: 'light' },
  { u: 0.89, v: 0.63, radius: 12, tone: 'deep' },
  { u: 0.94, v: 0.48, radius: 8, tone: 'light' },
  { u: 0.04, v: 0.39, radius: 16, tone: 'light' },
  { u: 0.09, v: 0.66, radius: 24, tone: 'mid' },
  { u: 0.13, v: 0.27, radius: 9, tone: 'light' },
  { u: 0.62, v: 0.79, radius: 11, tone: 'deep' },
  { u: 0.82, v: 0.78, radius: 9, tone: 'deep' },
  { u: 0.51, v: 0.23, radius: 7, tone: 'light' },
  { u: 0.15, v: 0.50, radius: 7, tone: 'mid' },
  { u: 0.96, v: 0.73, radius: 6, tone: 'mid' },
];

export const MOON_SPARKLES: readonly MoonSparkleSpec[] = [
  { u: 0.25, v: 0.27, size: 17 },
  { u: 0.28, v: 0.31, size: 7.5, opacity: 0.94 },
  { u: 0.47, v: 0.36, size: 18 },
  { u: 0.45, v: 0.43, size: 8, opacity: 0.95 },
  { u: 0.19, v: 0.58, size: 12 },
  { u: 0.42, v: 0.79, size: 15 },
  { u: 0.26, v: 0.72, size: 7.5, opacity: 0.92 },
  { u: 0.56, v: 0.53, size: 14 },
  { u: 0.61, v: 0.26, size: 17 },
  { u: 0.64, v: 0.31, size: 7.5, opacity: 0.94 },
  { u: 0.77, v: 0.33, size: 15 },
  { u: 0.72, v: 0.52, size: 8, opacity: 0.92 },
  { u: 0.87, v: 0.40, size: 17 },
  { u: 0.85, v: 0.47, size: 7.5, opacity: 0.92 },
  { u: 0.93, v: 0.62, size: 13 },
  { u: 0.03, v: 0.57, size: 15 },
  { u: 0.07, v: 0.31, size: 13 },
  { u: 0.11, v: 0.41, size: 7, opacity: 0.9 },
  { u: 0.69, v: 0.79, size: 13 },
  { u: 0.14, v: 0.77, size: 12 },
];
