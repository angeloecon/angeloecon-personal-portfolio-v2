import type {
  CursorDepthProfile,
  DepthGaugeStop,
  DepthMetrics,
  FishPose,
  OceanZoneKey,
  SectionAnchoredDepth,
} from '@/types/GlobalTypes';
import { clamp } from './math';

function resolveOceanZoneFromDepth(depthMeters: number): {
  zone: OceanZoneKey;
  zoneLabel: string;
  isLightSurface: boolean;
} {
  if (depthMeters < 170) {
    return {
      zone: 'surface',
      zoneLabel: 'The Surface',
      isLightSurface: true,
    };
  }
  if (depthMeters < 2000) {
    return {
      zone: 'twilight',
      zoneLabel: 'Twilight Zone',
      isLightSurface: false,
    };
  }
  if (depthMeters < 3500) {
    return {
      zone: 'midnight',
      zoneLabel: 'Midnight Zone',
      isLightSurface: false,
    };
  }
  return {
    zone: 'abyss',
    zoneLabel: 'The Abyss',
    isLightSurface: false,
  };
}

export function computeSectionAnchoredDepth(
  scrollY: number,
  rawProgress: number,
  stopAnchors: readonly number[],
  stops: readonly DepthGaugeStop[],
  viewportHeight = 0,
  rawSectionTops?: readonly number[],
): SectionAnchoredDepth {
  const progress = clamp(rawProgress, 0, 1);

  if (stops.length === 0 || stopAnchors.length !== stops.length) {
    const fallback = computeDepthMetrics(progress);
    return {
      ...fallback,
      railProgress: progress,
      activeSectionId: resolveActiveDepthStop(progress),
    };
  }

  const lastIndex = stops.length - 1;
  if (lastIndex === 0) {
    const only = stops[0];
    return {
      progress,
      depthMeters: only.depthMeters,
      railProgress: 0,
      activeSectionId: only.id,
      ...resolveOceanZoneFromDepth(only.depthMeters),
    };
  }

  const safeScroll = Math.max(0, scrollY);
  let depthMeters = stops[lastIndex].depthMeters;
  let railProgress = 1;
  let activeIndex = lastIndex;

  if (safeScroll <= stopAnchors[0]) {
    depthMeters = stops[0].depthMeters;
    railProgress = 0;
    activeIndex = 0;
  } else if (safeScroll >= stopAnchors[lastIndex]) {
    depthMeters = stops[lastIndex].depthMeters;
    railProgress = 1;
    activeIndex = lastIndex;
  } else {
    for (let i = 0; i < lastIndex; i += 1) {
      const startY = stopAnchors[i];
      const endY = stopAnchors[i + 1];
      if (safeScroll <= endY) {
        const span = Math.max(endY - startY, 1);
        const nextRawTop = rawSectionTops?.[i + 1] ?? endY;
        const switchY =
          viewportHeight > 0
            ? clamp(
                nextRawTop - viewportHeight * 0.5,
                startY + span * 0.15,
                endY - span * 0.15,
              )
            : startY + span * 0.5;

        let segmentT: number;
        if (safeScroll <= switchY) {
          const halfSpan = Math.max(switchY - startY, 1);
          segmentT = clamp((safeScroll - startY) / halfSpan, 0, 1) * 0.5;
          activeIndex = i;
        } else {
          const halfSpan = Math.max(endY - switchY, 1);
          segmentT = 0.5 + clamp((safeScroll - switchY) / halfSpan, 0, 1) * 0.5;
          activeIndex = i + 1;
        }

        depthMeters = Math.round(
          stops[i].depthMeters + (stops[i + 1].depthMeters - stops[i].depthMeters) * segmentT,
        );
        railProgress = (i + segmentT) / lastIndex;
        break;
      }
    }
  }

  return {
    progress,
    depthMeters,
    railProgress: clamp(railProgress, 0, 1),
    activeSectionId: stops[activeIndex].id,
    ...resolveOceanZoneFromDepth(depthMeters),
  };
}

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

  const marginX = safeWidth < 640 ? 22 : Math.min(84, safeWidth * 0.06);
  const swimSpan = safeWidth < 640 ? safeWidth - 96 : Math.min(240, safeWidth * 0.16);
  const wavePhase = progress * Math.PI * 3.5;

  const baseRightAnchor = safeWidth - marginX - 72;
  const x =
    safeWidth < 640
      ? clamp(safeWidth - 78 + Math.sin(wavePhase) * 16, 12, safeWidth - 68)
      : clamp(
          baseRightAnchor - ((Math.sin(wavePhase) + 1) * 0.5) * swimSpan,
          marginX,
          safeWidth - 88,
        );

  const underwaterFactor = clamp((progress - 0.02) / 0.14, 0, 1);
  const surfaceY = safeHeight - 102;
  const swimY = safeHeight * (0.24 + progress * 0.52) + Math.cos(wavePhase * 1.4) * 16;
  const y = clamp(
    surfaceY * (1 - underwaterFactor) + swimY * underwaterFactor,
    92,
    safeHeight - 92,
  );

  const curveSlope = -Math.cos(wavePhase);
  let facing: 1 | -1 = previousFacing;
  if (velocity < -1.5) {
    facing = -1;
  } else if (velocity > 1.5) {
    facing = 1;
  } else if (Math.abs(curveSlope) > 0.25) {
    facing = curveSlope >= 0 ? 1 : -1;
  }

  const velocityTilt = clamp(velocity * 1.4, -26, 26);
  const idleWaveTilt = Math.sin(wavePhase * 2) * 5;
  const tiltDeg = clamp(velocityTilt + idleWaveTilt, -30, 30);

  const speedMag = Math.min(Math.abs(velocity), 30);
  const tailDurationSec = Number(clamp(0.95 - speedMag * 0.022, 0.28, 0.95).toFixed(2));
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

export function formatDepthMeters(meters: number): string {
  const safe = Math.round(clamp(meters, 0, 4000));
  return `${safe.toLocaleString('en-US')}m`;
}

export function resolveActiveDepthStop(rawProgress: number): string {
  const progress = clamp(rawProgress, 0, 1);
  if (progress < 0.08) return 'hero';
  if (progress < 0.26) return 'tech-stack';
  if (progress < 0.46) return 'certificates';
  if (progress < 0.68) return 'journey';
  if (progress < 0.88) return 'gallery';
  return 'contact';
}

export function computeMinorTickPercents(
  stopCount: number,
  minorTicksPerSegment: number,
): number[] {
  const ticks: number[] = [];
  const totalSegments = Math.max(stopCount - 1, 1);
  for (let seg = 0; seg < totalSegments; seg += 1) {
    const startPct = (seg / totalSegments) * 100;
    const endPct = ((seg + 1) / totalSegments) * 100;
    for (let sub = 1; sub <= minorTicksPerSegment; sub += 1) {
      const frac = sub / (minorTicksPerSegment + 1);
      ticks.push(startPct + (endPct - startPct) * frac);
    }
  }
  return ticks;
}
