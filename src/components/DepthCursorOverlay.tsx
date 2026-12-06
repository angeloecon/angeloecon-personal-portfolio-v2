'use client';

import { createPortal } from 'react-dom';
import { useDepthCursor } from '@/hooks/useDepthCursor';
import type { DepthCursorOverlayProps } from '@/types/GlobalTypes';
import { computeCursorDepthProfile } from '@/utils/oceanDepth';

export function DepthCursorOverlay({
  scrollProgress,
  isLightSurface,
  theme,
}: DepthCursorOverlayProps) {
  const profile = computeCursorDepthProfile(scrollProgress);
  const {
    enabled,
    visible,
    isHoveringInteractive,
    ripples,
    ringRef,
    dotRef,
    spotlightRef,
    textureRef,
  } = useDepthCursor(profile);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  const useDarkSurfaceRing = isLightSurface && theme === 'light';
  const ringDiameter = isHoveringInteractive ? 44 : 26;
  const flashlightOpacity = visible ? profile.flashlightIntensity : 0;

  return createPortal(
    <>
      <div
        data-testid="depth-cursor-flashlight-layer"
        data-cursor-mode={profile.mode}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
      >
        <div
          ref={spotlightRef}
          data-testid="depth-cursor-flashlight"
          className="pointer-events-none fixed inset-0 transition-opacity duration-500"
          style={{
            opacity: flashlightOpacity,
            background: `radial-gradient(circle ${profile.spotlightRadiusPx}px at var(--cursor-x, -300px) var(--cursor-y, -300px), rgba(64, 240, 255, 0.24) 0%, rgba(28, 188, 224, 0.12) 38%, rgba(10, 112, 160, 0.04) 66%, transparent 100%)`,
            mixBlendMode: 'screen',
          }}
        />

        <div
          ref={textureRef}
          className="abyss-hidden-contours pointer-events-none fixed inset-0 transition-opacity duration-500"
          style={{
            opacity: flashlightOpacity * 0.78,
            WebkitMaskImage: `radial-gradient(circle ${Math.round(profile.spotlightRadiusPx * 0.72)}px at var(--cursor-x, -300px) var(--cursor-y, -300px), rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%)`,
            maskImage: `radial-gradient(circle ${Math.round(profile.spotlightRadiusPx * 0.72)}px at var(--cursor-x, -300px) var(--cursor-y, -300px), rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%)`,
          }}
        />
      </div>

      <div
        data-testid="depth-cursor-overlay"
        data-cursor-mode={profile.mode}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[10001] overflow-hidden"
      >
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="cursor-water-ripple pointer-events-none fixed rounded-full"
            style={{
              left: `${ripple.x}px`,
              top: `${ripple.y}px`,
              borderColor:
                useDarkSurfaceRing && !ripple.isDeep
                  ? 'rgba(8, 56, 84, 0.62)'
                  : 'rgba(94, 242, 255, 0.78)',
              boxShadow: ripple.isDeep
                ? '0 0 18px rgba(56, 232, 245, 0.45)'
                : '0 0 8px rgba(14, 108, 135, 0.2)',
            }}
          />
        ))}

        <div
          ref={ringRef}
          data-testid="depth-cursor-ring"
          className="pointer-events-none fixed top-0 left-0 rounded-full transition-[width,height,border-color,background-color,box-shadow,opacity] duration-200 ease-out will-change-transform"
          style={{
            width: `${ringDiameter}px`,
            height: `${ringDiameter}px`,
            opacity: visible ? profile.ringOpacity : 0,
            borderWidth: '1.5px',
            borderStyle: 'solid',
            borderColor: useDarkSurfaceRing
              ? isHoveringInteractive
                ? 'rgba(8, 45, 74, 0.9)'
                : 'rgba(10, 62, 92, 0.65)'
              : isHoveringInteractive
                ? 'rgba(110, 246, 255, 0.95)'
                : 'rgba(110, 246, 255, 0.68)',
            backgroundColor: isHoveringInteractive
              ? useDarkSurfaceRing
                ? 'rgba(14, 108, 135, 0.08)'
                : 'rgba(56, 232, 245, 0.12)'
              : 'transparent',
            boxShadow:
              profile.flashlightIntensity > 0.2
                ? `0 0 ${Math.round(14 + profile.flashlightIntensity * 16)}px rgba(56, 232, 245, ${(0.35 + profile.flashlightIntensity * 0.35).toFixed(2)})`
                : 'none',
          }}
        />

        <div
          ref={dotRef}
          className="pointer-events-none fixed top-0 left-0 h-1.5 w-1.5 rounded-full transition-opacity duration-200 will-change-transform"
          style={{
            opacity: visible ? 0.95 : 0,
            backgroundColor: useDarkSurfaceRing ? '#082c48' : '#7ef6ff',
            boxShadow: useDarkSurfaceRing
              ? 'none'
              : '0 0 10px rgba(96, 244, 255, 0.85)',
          }}
        />
      </div>
    </>,
    document.body,
  );
}
