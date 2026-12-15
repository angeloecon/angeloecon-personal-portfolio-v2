'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { INTERACTIVE_CURSOR_SELECTOR } from '@/constants/oceanVisuals';
import type { WaterRipple } from '@/types/GlobalTypes';

const COARSE_POINTER_QUERY = '(hover: none), (pointer: coarse)';
const SETTLE_THRESHOLD_PX = 0.2;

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

export function useDepthCursor() {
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

  const targetPosRef = useRef({ x: -200, y: -200 });
  const currentPosRef = useRef({ x: -200, y: -200 });
  const hasPointerRef = useRef(false);
  const rippleCounterRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const applyCursorDom = (cx: number, cy: number, tx: number, ty: number) => {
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
    };

    const animate = () => {
      rafId = 0;
      const ease = prefersReducedMotion ? 1 : 0.22;
      const dx = targetPosRef.current.x - currentPosRef.current.x;
      const dy = targetPosRef.current.y - currentPosRef.current.y;

      const settled =
        Math.abs(dx) < SETTLE_THRESHOLD_PX && Math.abs(dy) < SETTLE_THRESHOLD_PX;

      if (settled) {
        currentPosRef.current.x = targetPosRef.current.x;
        currentPosRef.current.y = targetPosRef.current.y;
      } else {
        currentPosRef.current.x += dx * ease;
        currentPosRef.current.y += dy * ease;
      }

      applyCursorDom(
        currentPosRef.current.x,
        currentPosRef.current.y,
        targetPosRef.current.x,
        targetPosRef.current.y,
      );

      if (!settled) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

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

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      }
      scheduleFrame();

      const targetEl = event.target instanceof Element ? event.target : null;
      const interactive = Boolean(targetEl?.closest(INTERACTIVE_CURSOR_SELECTOR));
      setIsHoveringInteractive((prev) => (prev === interactive ? prev : interactive));
    };

    const handlePointerLeave = () => {
      hasPointerRef.current = false;
      setVisible(false);
      setIsHoveringInteractive(false);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const id = ++rippleCounterRef.current;
      const flashlightLayer = document.querySelector<HTMLElement>(
        '[data-testid="depth-cursor-flashlight-layer"]',
      );
      const isDeep = Number(flashlightLayer?.dataset.flashlightIntensity ?? '0') > 0.35;
      setRipples((prev) => [
        ...prev.slice(-5),
        { id, x: event.clientX, y: event.clientY, isDeep },
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 720);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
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
  };
}
