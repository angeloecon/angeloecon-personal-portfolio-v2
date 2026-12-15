import { DEPTH_RAIL_CONFIG } from '@/constants/navigation';
import type { FishPose } from '@/types/GlobalTypes';
import { computeCursorDepthProfile, formatDepthMeters } from './oceanDepth';

export interface ScrollDomCache {
  rootZoneEl: HTMLElement | null;
  depthTrackEl: HTMLElement | null;
  depthMarkerEl: HTMLElement | null;
  depthFillEl: HTMLElement | null;
  depthReadoutEl: HTMLElement | null;
  fishWrapEl: HTMLElement | null;
  fishTiltEl: HTMLElement | null;
  fishFacingEl: HTMLElement | null;
  fishTailEl: HTMLElement | null;
  cursorFlashlightLayerEl: HTMLElement | null;
  cursorFlashlightEl: HTMLElement | null;
  cursorOverlayEl: HTMLElement | null;
  cursorRingEl: HTMLElement | null;
}

export function createScrollDomCache(): ScrollDomCache {
  return {
    rootZoneEl: null,
    depthTrackEl: null,
    depthMarkerEl: null,
    depthFillEl: null,
    depthReadoutEl: null,
    fishWrapEl: null,
    fishTiltEl: null,
    fishFacingEl: null,
    fishTailEl: null,
    cursorFlashlightLayerEl: null,
    cursorFlashlightEl: null,
    cursorOverlayEl: null,
    cursorRingEl: null,
  };
}

function resolveCachedEl(
  cache: ScrollDomCache,
  key: keyof ScrollDomCache,
  selector: string,
): HTMLElement | null {
  const existing = cache[key];
  if (existing && existing.isConnected) {
    return existing;
  }
  const found = document.querySelector<HTMLElement>(selector);
  cache[key] = found;
  return found;
}

export function syncDepthGaugeDom(
  cache: ScrollDomCache,
  railProgress: number,
  depthMeters: number,
): void {
  const depthTrackEl = resolveCachedEl(cache, 'depthTrackEl', '[data-testid="depth-gauge-track"]');
  const depthMarkerEl = resolveCachedEl(cache, 'depthMarkerEl', '[data-testid="depth-gauge-marker"]');
  const depthFillEl = resolveCachedEl(cache, 'depthFillEl', '[data-testid="depth-gauge-fill"]');
  const depthReadoutEl = resolveCachedEl(cache, 'depthReadoutEl', '[data-testid="depth-gauge-readout"]');
  const rootZoneEl = resolveCachedEl(cache, 'rootZoneEl', '[data-ocean-zone]');

  if (depthTrackEl && depthMarkerEl) {
    const trackHeight = depthTrackEl.offsetHeight || DEPTH_RAIL_CONFIG.heightPx;
    depthMarkerEl.style.transform = `translate3d(0, ${(railProgress * trackHeight).toFixed(2)}px, 0)`;
  }

  if (depthFillEl) {
    depthFillEl.style.transform = `scaleY(${railProgress.toFixed(4)})`;
  }

  const formattedDepth = formatDepthMeters(depthMeters);
  if (depthReadoutEl && depthReadoutEl.textContent !== formattedDepth) {
    depthReadoutEl.textContent = formattedDepth;
  }

  const mobileReadoutEl = document.querySelector<HTMLElement>('[data-testid="mobile-depth-readout"]');
  if (mobileReadoutEl) {
    const mobileText = `Current Depth · ${formattedDepth}`;
    if (mobileReadoutEl.textContent !== mobileText) {
      mobileReadoutEl.textContent = mobileText;
    }
  }

  if (rootZoneEl) {
    const depthStr = String(depthMeters);
    if (rootZoneEl.dataset.depthMeters !== depthStr) {
      rootZoneEl.dataset.depthMeters = depthStr;
    }
  }
}

export function syncFishCompanionDom(
  cache: ScrollDomCache,
  pose: FishPose,
  depthMeters: number,
): void {
  const fishWrapEl = resolveCachedEl(cache, 'fishWrapEl', '[data-testid="ocean-fish-companion"]');
  if (!fishWrapEl) return;

  const fishTiltEl = resolveCachedEl(cache, 'fishTiltEl', '[data-fish-tilt]');
  const fishFacingEl = resolveCachedEl(cache, 'fishFacingEl', '[data-fish-facing]');
  const fishTailEl = resolveCachedEl(cache, 'fishTailEl', '[data-fish-tail]');

  fishWrapEl.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0)`;
  fishWrapEl.dataset.facing = String(pose.facing);
  fishWrapEl.dataset.depth = String(depthMeters);

  const glowOpacity = pose.bioluminescence;
  const isDeepGlow = glowOpacity > 0.45;
  fishWrapEl.style.setProperty('--fish-primary', isDeepGlow ? '#38e8f5' : '#f48c5b');
  fishWrapEl.style.setProperty('--fish-secondary', isDeepGlow ? '#0ea5e9' : '#f7c27c');
  fishWrapEl.style.setProperty('--fish-tail-end', isDeepGlow ? '#0369a1' : '#d9643a');
  fishWrapEl.style.setProperty('--fish-fin', isDeepGlow ? '#7ef9ff' : '#ffd8a8');
  fishWrapEl.style.setProperty('--fish-stripe', glowOpacity > 0.35 ? '#d8feff' : '#fff7ed');
  fishWrapEl.style.setProperty('--fish-stripe-opacity', (0.55 + glowOpacity * 0.4).toFixed(2));

  if (fishTiltEl) {
    fishTiltEl.style.transform = `rotate(${pose.tiltDeg}deg)`;
    fishTiltEl.style.filter =
      glowOpacity > 0.2
        ? `drop-shadow(0 0 ${Math.round(6 + glowOpacity * 12)}px rgba(56, 232, 245, ${(
            0.25 +
            glowOpacity * 0.45
          ).toFixed(2)}))`
        : 'drop-shadow(0 6px 10px rgba(8, 45, 72, 0.22))';
  }

  if (fishFacingEl) {
    fishFacingEl.style.transform = `scaleX(${pose.facing})`;
  }

  if (fishTailEl) {
    fishTailEl.style.setProperty('--tail-duration', `${pose.tailDurationSec}s`);
  }
}

export function syncCursorDepthDom(
  cache: ScrollDomCache,
  scrollProgress: number,
): void {
  const profile = computeCursorDepthProfile(scrollProgress);
  const flashlightLayer = resolveCachedEl(
    cache,
    'cursorFlashlightLayerEl',
    '[data-testid="depth-cursor-flashlight-layer"]',
  );
  const flashlightEl = resolveCachedEl(
    cache,
    'cursorFlashlightEl',
    '[data-testid="depth-cursor-flashlight"]',
  );
  const overlayEl = resolveCachedEl(
    cache,
    'cursorOverlayEl',
    '[data-testid="depth-cursor-overlay"]',
  );
  const ringEl = resolveCachedEl(
    cache,
    'cursorRingEl',
    '[data-testid="depth-cursor-ring"]',
  );

  if (flashlightLayer) {
    flashlightLayer.dataset.cursorMode = profile.mode;
    flashlightLayer.dataset.flashlightIntensity = String(profile.flashlightIntensity);
  }

  if (flashlightEl) {
    flashlightEl.style.setProperty(
      '--cursor-flashlight-intensity',
      String(profile.flashlightIntensity),
    );
    flashlightEl.style.setProperty('--cursor-spotlight-radius', `${profile.spotlightRadiusPx}px`);
  }

  if (overlayEl) {
    overlayEl.dataset.cursorMode = profile.mode;
  }

  if (ringEl) {
    ringEl.style.setProperty('--cursor-ring-opacity', String(profile.ringOpacity));
    ringEl.style.boxShadow =
      profile.flashlightIntensity > 0.2
        ? `0 0 ${Math.round(14 + profile.flashlightIntensity * 16)}px rgba(56, 232, 245, ${(
            0.35 +
            profile.flashlightIntensity * 0.35
          ).toFixed(2)})`
        : 'none';
  }
}
