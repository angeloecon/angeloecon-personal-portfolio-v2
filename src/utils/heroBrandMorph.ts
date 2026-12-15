import { HERO_BRAND_DOCK_CONFIG } from '@/constants/navigation';
import type { BrandRectMetrics } from '@/types/GlobalTypes';
import { clamp } from './math';

export interface HeroBrandPose {
  x: number;
  y: number;
  scale: number;
}

export function computeHeroBrandScale(
  heroFontSize: number,
  navFontSize: number,
): number {
  const safeHeroFontSize = Math.max(heroFontSize, 1);
  return clamp(navFontSize / safeHeroFontSize, 0.1, 1);
}

export function resolveHeroBrandDockTarget(
  scrollY: number,
  heroViewportTop: number,
  navTop: number,
  currentlyDocked: boolean,
): boolean {
  const safeScroll = Math.max(0, scrollY);

  if (safeScroll <= HERO_BRAND_DOCK_CONFIG.minScrollToDockPx * 0.65) {
    return false;
  }

  if (!currentlyDocked) {
    return (
      safeScroll >= HERO_BRAND_DOCK_CONFIG.minScrollToDockPx &&
      heroViewportTop <= navTop + HERO_BRAND_DOCK_CONFIG.dockOffsetBelowNavPx
    );
  }

  return heroViewportTop < navTop + HERO_BRAND_DOCK_CONFIG.undockOffsetBelowNavPx;
}

export function computeHeroBrandFlightPose(
  start: HeroBrandPose,
  target: HeroBrandPose,
  rawProgress: number,
): HeroBrandPose {
  const t = clamp(rawProgress, 0, 1);
  return {
    x: start.x + (target.x - start.x) * t,
    y: start.y + (target.y - start.y) * t,
    scale: start.scale + (target.scale - start.scale) * t,
  };
}

export function computeDockFlightStartPose(
  heroRect: BrandRectMetrics,
  navRect: BrandRectMetrics,
): HeroBrandPose {
  return {
    x: heroRect.left,
    y: Math.max(heroRect.top, navRect.top - 16),
    scale: 1,
  };
}
