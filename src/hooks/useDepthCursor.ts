'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { INTERACTIVE_CURSOR_SELECTOR } from '@/constants/oceanVisuals';
import type { CursorDepthProfile, WaterRipple } from '@/types/GlobalTypes';

const COARSE_POINTER_QUERY = '(hover: none), (pointer: coarse)';

function subscribePointerCapability(onStoreChange: () => void) {
  const query = window.matchMedia(COARSE_POINTER_QUERY);
  query.addEventListener('change', onStoreChange);
  return () => query.removeEventListener('change', onStoreChange);
}

function getClientFinePointer(): boolean {
  return !window.matchMedia(COARSE_POINTER_QUERY).matches;
}

function getServerFinePointer(): boolean {
  return false;
}

export function useDepthCursor(profile: CursorDepthProfile) {
  const enabled = useSyncExternalStore(
    subscribePointerCapability,
    getClientFinePointer,
    getServerFinePointer,
  );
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
  const profileRef = useRef(profile);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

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
      const interactive = Boolean(targetEl?.closest(INTERACTIVE_CURSOR_SELECTOR));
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

  return {
    enabled,
    visible,
    isHoveringInteractive,
    ripples,
    ringRef,
    dotRef,
    spotlightRef,
    textureRef,
  };
}
