/**
 * Pure Ocean Depth, Fish Kinematics, Gallery Filtering, and Contact Form Validation Logic
 * Decoupled from React/DOM for deterministic unit testing with node:test.
 */

import type { GalleryCategory, GalleryItem } from '../data/portfolioData';

export type OceanZoneKey = 'surface' | 'twilight' | 'midnight' | 'abyss';

export interface DepthMetrics {
  progress: number; // Clamped 0..1
  depthMeters: number; // 0..4000
  zone: OceanZoneKey;
  zoneLabel: string;
  isLightSurface: boolean;
}

export interface FishPose {
  x: number;
  y: number;
  tiltDeg: number;
  facing: 1 | -1; // 1 = swimming right/down-right, -1 = flipped left/up-left
  tailDurationSec: number;
  bioluminescence: number; // 0 (sunlit coral) -> 1 (deep-sea bioluminescent cyan)
}

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export interface ContactFormValidation {
  isValid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Computes the current ocean depth (0m to 4,000m) and thematic zone
 * from normalized scroll progress (0..1).
 */
export function computeDepthMetrics(rawProgress: number): DepthMetrics {
  const progress = clamp(rawProgress, 0, 1);
  const depthMeters = Math.round(progress * 4000);

  if (progress < 0.11) {
    return {
      progress,
      depthMeters,
      zone: 'surface',
      zoneLabel: 'The Surface',
      isLightSurface: true,
    };
  }
  if (progress < 0.48) {
    return {
      progress,
      depthMeters,
      zone: 'twilight',
      zoneLabel: 'Twilight Zone',
      isLightSurface: false,
    };
  }
  if (progress < 0.8) {
    return {
      progress,
      depthMeters,
      zone: 'midnight',
      zoneLabel: 'Midnight Zone',
      isLightSurface: false,
    };
  }
  return {
    progress,
    depthMeters,
    zone: 'abyss',
    zoneLabel: 'The Abyss',
    isLightSurface: false,
  };
}

/**
 * Computes the companion fish's curved swimming coordinates, pitch tilt,
 * horizontal flip direction, tail wag speed, and bioluminescence intensity.
 */
export function computeFishPose(
  rawProgress: number,
  velocity: number,
  viewportWidth: number,
  viewportHeight: number,
  previousFacing: 1 | -1 = 1,
): FishPose {
  const progress = clamp(rawProgress, 0, 1);
  const safeWidth = Math.max(320, viewportWidth);
  const safeHeight = Math.max(480, viewportHeight);

  // Gentle curved swimming path staying near outer margins so content remains unobstructed
  const marginX = safeWidth < 640 ? 22 : Math.min(84, safeWidth * 0.06);
  const swimSpan = safeWidth < 640 ? safeWidth - 96 : Math.min(240, safeWidth * 0.16);
  const wavePhase = progress * Math.PI * 3.5;

  // On desktop, swim gracefully along the right-hand ocean current corridor;
  // sinusoidal sway weaves inward and outward organically.
  const baseRightAnchor = safeWidth - marginX - 72;
  const x =
    safeWidth < 640
      ? clamp(safeWidth - 78 + Math.sin(wavePhase) * 16, 12, safeWidth - 68)
      : clamp(baseRightAnchor - ((Math.sin(wavePhase) + 1) * 0.5) * swimSpan, marginX, safeWidth - 88);

  // At surface (progress ~ 0), keep the fish submerged near the bottom waterline
  // so it never floats in the sky over the 3D tropical island; then glide across viewport depth.
  const underwaterFactor = clamp((progress - 0.02) / 0.14, 0, 1);
  const surfaceY = safeHeight - 102;
  const swimY = safeHeight * (0.24 + progress * 0.52) + Math.cos(wavePhase * 1.4) * 16;
  const y = clamp(
    surfaceY * (1 - underwaterFactor) + swimY * underwaterFactor,
    92,
    safeHeight - 92,
  );

  // Determine horizontal facing and vertical pitch tilt from scroll velocity + curve slope
  const curveSlope = -Math.cos(wavePhase); // Negative = moving left, Positive = moving right
  let facing: 1 | -1 = previousFacing;
  if (velocity < -1.5) {
    // Swimming back up toward surface flips the fish playfully
    facing = -1;
  } else if (velocity > 1.5) {
    facing = 1;
  } else if (Math.abs(curveSlope) > 0.25) {
    facing = curveSlope >= 0 ? 1 : -1;
  }

  // Subtle nose pitch reacting to scroll speed & direction (-28deg upward to +28deg diving)
  const velocityTilt = clamp(velocity * 1.4, -26, 26);
  const idleWaveTilt = Math.sin(wavePhase * 2) * 5;
  const tiltDeg = clamp(velocityTilt + idleWaveTilt, -30, 30);

  // Faster tail wag when swimming briskly, calm glide when idle
  const speedMag = Math.min(Math.abs(velocity), 30);
  const tailDurationSec = Number(clamp(0.95 - speedMag * 0.022, 0.28, 0.95).toFixed(2));

  // Transition smoothly into bioluminescent cyan accents below 55% depth
  const bioluminescence = Number(clamp((progress - 0.5) / 0.42, 0, 1).toFixed(3));

  return {
    x: Math.round(x),
    y: Math.round(y),
    tiltDeg: Number(tiltDeg.toFixed(1)),
    facing,
    tailDurationSec,
    bioluminescence,
  };
}

/**
 * Pure filter function for the Gallery showcase.
 * Easily extensible for any number of future Journey categories.
 */
export function filterGalleryItems(
  items: readonly GalleryItem[],
  category: GalleryCategory,
): GalleryItem[] {
  if (category === 'All') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

/**
 * Strict validation for the deep-sea Contact / Join Me form.
 */
export function validateContactForm(values: ContactFormValues): ContactFormValidation {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail) {
    errors.email = 'Please provide an email address so I can reply.';
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Computes dramatic upward parallax travel (-260px to -500px) for a Tech Stack bubble
 * based on its buoyancy speedFactor (0.8..1.45), ensuring bubbles rush upward as you dive.
 */
export function computeBubbleTravel(speedFactor: number): number {
  const normalized = clamp((speedFactor - 0.8) / 0.65, 0, 1);
  return -Math.round(260 + normalized * 240);
}

export interface CursorDepthProfile {
  mode: 'surface' | 'transition' | 'flashlight';
  flashlightIntensity: number; // 0 at surface -> 1 in deep midnight/abyss
  spotlightRadiusPx: number; // Expands smoothly as user dives deeper
  ringOpacity: number; // Crisp ring at surface, softer reticle in deep flashlight mode
}

/**
 * Computes depth-adaptive cursor parameters from normalized scroll progress (0..1):
 * - Surface (0..0.42): clean minimal ring, flashlight off
 * - Transition (0.42..0.68): gradually activates bioluminescent flashlight
 * - Deep (0.68..1.0): full radial cyan/teal bioluminescent spotlight
 */
export function computeCursorDepthProfile(rawProgress: number): CursorDepthProfile {
  const progress = clamp(rawProgress, 0, 1);
  const flashlightIntensity = Number(clamp((progress - 0.42) / 0.38, 0, 1).toFixed(3));
  const spotlightRadiusPx = Math.round(180 + flashlightIntensity * 220);
  const ringOpacity = Number((0.92 - flashlightIntensity * 0.34).toFixed(3));

  let mode: CursorDepthProfile['mode'] = 'surface';
  if (flashlightIntensity >= 0.65) {
    mode = 'flashlight';
  } else if (flashlightIntensity > 0) {
    mode = 'transition';
  }

  return {
    mode,
    flashlightIntensity,
    spotlightRadiusPx,
    ringOpacity,
  };
}


/**
 * Computes vertical translateY percentage for the preloader's rising wave fill:
 * - At 0%: water starts fully below viewport (100%)
 * - At 100%: water crest rises past the top of viewport (0%)
 */
export function computePreloaderWaveOffset(rawPercent: number): number {
  const pct = clamp(rawPercent, 0, 100);
  return Number((100 - pct).toFixed(2));
}

export interface SkyParallaxTarget {
  x: number; // Clamped -1..1
  y: number; // Clamped -1..1
}

/**
 * Computes normalized sky parallax targets (-1..1) from pointer coordinates on desktop,
 * or falls back to a gentle sinusoidal ambient drift on touch/mobile devices.
 */
export function computeSkyParallax(
  pointerX: number,
  pointerY: number,
  viewportWidth: number,
  viewportHeight: number,
  isTouchDevice: boolean,
  elapsedSec: number,
): SkyParallaxTarget {
  if (isTouchDevice) {
    return {
      x: Number((Math.sin(elapsedSec * 0.38) * 0.42).toFixed(3)),
      y: Number((Math.cos(elapsedSec * 0.27) * 0.28).toFixed(3)),
    };
  }
  const safeW = Math.max(viewportWidth, 1);
  const safeH = Math.max(viewportHeight, 1);
  const nx = clamp((pointerX / safeW) * 2 - 1, -1, 1);
  const ny = clamp(-((pointerY / safeH) * 2 - 1), -1, 1);
  return {
    x: Number(nx.toFixed(3)),
    y: Number(ny.toFixed(3)),
  };
}