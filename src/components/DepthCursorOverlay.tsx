'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { computeCursorDepthProfile } from '../utils/oceanMath';

interface DepthCursorOverlayProps {
  scrollProgress: number;
  isLightSurface: boolean;
  theme: 'light' | 'dark';
}

interface WaterRipple {
  id: number;
  x: number;
  y: number;
  isDeep: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])';

/**
 * Top-Level Depth-Adaptive Custom Mouse Pointer (mounted at document.body outside Locomotive Scroll):
 * - Automatically disabled on touch / coarse-pointer devices.
 * - At the Surface: clean minimal ring that expands subtly on interactive elements & spawns water ripples on click.
 * - In the Deep (Midnight Zone & Abyss): smoothly transitions into a soft bioluminescent cyan/teal
 *   flashlight/spotlight that illuminates dark water, card borders, and subtle bathymetric deep-sea textures.
 */
export function DepthCursorOverlay({
  scrollProgress,
  isLightSurface,
  theme,
}: DepthCursorOverlayProps) {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [ripples, setRipples] = useState<WaterRipple[]>([]);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const textureRef = useRef<HTMLDivElement | null>(null);

  const targetPosRef = useRef({ x: -200, y: -200 });
  const currentPosRef = useRef({ x: -200, y: -200 });
  const hasPointerRef = useRef(false);
  const rippleCounterRef = useRef(0);
  const profile = computeCursorDepthProfile(scrollProgress);
  const profileRef = useRef(profile);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  // Detect fine pointer capability (automatically disabled on touch/mobile devices)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarseQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    const syncCapability = () => {
      setEnabled(!coarseQuery.matches);
    };
    syncCapability();
    coarseQuery.addEventListener('change', syncCapability);
    return () => coarseQuery.removeEventListener('change', syncCapability);
  }, []);

  // Pointer listeners + smooth RAF tracking (zero React re-renders on mousemove)
  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      targetPosRef.current.x = event.clientX;
      targetPosRef.current.y = event.clientY;

      if (!hasPointerRef.current) {
        hasPointerRef.current = true;
        currentPosRef.current.x = event.clientX;
        currentPosRef.current.y = event.clientY;
        setVisible(true);
      }

      const targetEl = event.target instanceof Element ? event.target : null;
      const interactive = Boolean(targetEl?.closest(INTERACTIVE_SELECTOR));
      setIsHoveringInteractive((prev) => (prev === interactive ? prev : interactive));
    };

    const handlePointerLeave = () => {
      hasPointerRef.current = false;
      setVisible(false);
      setIsHoveringInteractive(false);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const id = ++rippleCounterRef.current;
      const isDeep = profileRef.current.flashlightIntensity > 0.35;
      setRipples((prev) => [
        ...prev.slice(-5),
        { id, x: event.clientX, y: event.clientY, isDeep },
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 720);
    };

    const animate = () => {
      const ease = prefersReducedMotion ? 1 : 0.22;
      currentPosRef.current.x += (targetPosRef.current.x - currentPosRef.current.x) * ease;
      currentPosRef.current.y += (targetPosRef.current.y - currentPosRef.current.y) * ease;

      const cx = currentPosRef.current.x;
      const cy = currentPosRef.current.y;
      const tx = targetPosRef.current.x;
      const ty = targetPosRef.current.y;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty('--cursor-x', `${cx}px`);
        spotlightRef.current.style.setProperty('--cursor-y', `${cy}px`);
      }
      if (textureRef.current) {
        textureRef.current.style.setProperty('--cursor-x', `${cx}px`);
        textureRef.current.style.setProperty('--cursor-y', `${cy}px`);
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  const useDarkSurfaceRing = isLightSurface && theme === 'light';
  const ringDiameter = isHoveringInteractive ? 44 : 26;
  const flashlightOpacity = visible ? profile.flashlightIntensity : 0;

  return createPortal(
    <>
      {/* Deep-Sea Bioluminescent Flashlight & Hidden Bathymetric Contours (illuminates Midnight & Abyss water/cards) */}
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

      {/* Top-Level Pointer Ring, Focal Dot & Click Water Ripples (z-10000 above all layers) */}
      <div
        data-testid="depth-cursor-overlay"
        data-cursor-mode={profile.mode}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[10000] overflow-hidden"
      >
        {/* Water Ripple Rings spawned on click */}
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

        {/* Minimal Surface Ring -> Glowing Reticle in the Deep */}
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

        {/* Crisp Center Focal Dot */}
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
