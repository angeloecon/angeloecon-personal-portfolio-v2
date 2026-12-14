'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_PROFILE } from '@/data/portfolioData';
import type { OceanPreloaderProps } from '@/types/GlobalTypes';
import { computePreloaderWaveOffset } from '@/utils/oceanEffects';
import { TechBubbleBurstCanvas } from './TechBubbleBurstCanvas';

export function OceanPreloader({
  progress,
  isReady,
  onRevealStart,
  onComplete,
}: OceanPreloaderProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const waterLayerRef = useRef<HTMLDivElement | null>(null);
  const percentTextRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const targetProgressRef = useRef(progress);
  const isReadyRef = useRef(isReady);
  const displayedProgressRef = useRef(0);
  const exitStartedRef = useRef(false);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    targetProgressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    isReadyRef.current = isReady;
  }, [isReady]);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let exitTimeline: gsap.core.Timeline | null = null;
    let lastTime = performance.now();

    const applyProgress = (rawValue: number) => {
      const clamped = Math.max(0, Math.min(100, rawValue));
      const rounded = Math.round(clamped);
      const waterOffset = computePreloaderWaveOffset(clamped);

      if (waterLayerRef.current) {
        waterLayerRef.current.style.transform = `translate3d(0, ${waterOffset}%, 0)`;
      }
      if (percentTextRef.current) {
        percentTextRef.current.textContent = String(rounded);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;
      }
      overlay.dataset.progress = String(rounded);
      overlay.setAttribute('aria-label', `Loading portfolio: ${rounded}%`);
    };

    const triggerReveal = () => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      onRevealStart?.();
    };

    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    const startExitSequence = () => {
      if (exitStartedRef.current) return;
      exitStartedRef.current = true;
      applyProgress(100);

      const tl = gsap.timeline();
      exitTimeline = tl;

      if (prefersReducedMotion) {
        tl.to(overlay, {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
          onStart: triggerReveal,
          onComplete: finish,
        });
        return;
      }

      if (contentRef.current) {
        tl.to(
          contentRef.current,
          { y: -22, opacity: 0, duration: 0.24, ease: 'power2.in' },
          '+=0.04',
        );
      }

      tl.to(
        overlay,
        {
          yPercent: -108,
          duration: 0.52,
          ease: 'power4.inOut',
          onStart: triggerReveal,
          onComplete: finish,
        },
        '-=0.12',
      );
    };

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const target = isReadyRef.current ? 100 : targetProgressRef.current;

      if (prefersReducedMotion) {
        displayedProgressRef.current = target;
        applyProgress(target);
        if (isReadyRef.current) {
          startExitSequence();
          return;
        }
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const current = displayedProgressRef.current;
      const diff = target - current;

      if (diff > 0) {
        const smoothing = 1 - Math.exp(-dt * 9.5);
        const next = diff < 0.35 ? target : current + Math.max(diff * smoothing, dt * 42);
        displayedProgressRef.current = Math.min(target, next);
        applyProgress(displayedProgressRef.current);
      }

      if (isReadyRef.current && displayedProgressRef.current >= 99.8) {
        startExitSequence();
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      exitTimeline?.kill();
    };
  }, [onRevealStart, onComplete]);

  return (
    <div
      ref={overlayRef}
      data-testid="ocean-preloader"
      data-progress="0"
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio: 0%"
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center overflow-hidden bg-[#041d34] dark:bg-[#030b1a]"
    >
      <div
        ref={waterLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full will-change-transform"
        style={{ transform: 'translate3d(0, 100%, 0)' }}
      >
        <svg
          viewBox="0 0 1600 140"
          fill="none"
          preserveAspectRatio="none"
          className="preloader-wave-back absolute -top-[88px] -left-[8%] h-[104px] w-[116%]"
        >
          <path
            d="M0 72 C240 22, 460 118, 760 66 C1040 16, 1280 108, 1600 58 L1600 140 L0 140 Z"
            className="fill-[rgba(66,224,242,0.44)] dark:fill-[rgba(28,148,184,0.45)]"
          />
        </svg>

        <svg
          viewBox="0 0 1600 140"
          fill="none"
          preserveAspectRatio="none"
          className="preloader-wave-front absolute -top-[70px] -left-[8%] h-[88px] w-[116%]"
        >
          <path
            d="M0 64 C260 112, 520 18, 820 70 C1100 118, 1340 24, 1600 66 L1600 140 L0 140 Z"
            className="fill-[#0a5e78] dark:fill-[#093f5c]"
          />
          <path
            d="M0 64 C260 112, 520 18, 820 70 C1100 118, 1340 24, 1600 66"
            stroke="rgba(164, 248, 255, 0.55)"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#0a5e78] via-[#07425d] to-[#031b30] dark:from-[#093f5c] dark:via-[#06243d] dark:to-[#020a18]" />
      </div>

      <TechBubbleBurstCanvas autoTrigger className="z-[5]" testId="preloader-bubbles" />

      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center px-6 text-center select-none"
      >
        <p className="font-mono text-xs tracking-[0.26em] uppercase text-[#8cebf8]">
          Surfacing
        </p>

        <h1 className="mt-3 font-display text-[clamp(1.9rem,4.3vw,3.2rem)] font-bold leading-[1.12] tracking-[0.02em] text-white">
          {PORTFOLIO_PROFILE.name}
        </h1>

        <div className="mt-7 flex items-baseline gap-1 font-mono text-4xl font-semibold tracking-tight text-[#dffbff] tabular-nums sm:text-5xl">
          <span ref={percentTextRef} data-testid="preloader-percent">
            0
          </span>
          <span className="text-xl text-[#6eeaf7] sm:text-2xl">%</span>
        </div>

        <div
          aria-hidden="true"
          className="mt-5 h-[2px] w-48 overflow-hidden rounded-full bg-white/18 sm:w-56"
        >
          <div
            ref={progressBarRef}
            className="h-full origin-left rounded-full bg-[#6ff2ff] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </div>
  );
}
