'use client';

import { useEffect, useRef } from 'react';
import type { ActiveBubble, TechBubbleBurstCanvasProps } from '@/types/GlobalTypes';
import { createRandomBubbleBurst, drawBubbleParticle } from '@/utils/oceanEffects';

export function TechBubbleBurstCanvas({
  autoTrigger = false,
  className = 'z-0',
  testId = 'tech-bubble-burst-canvas',
}: TechBubbleBurstCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const hostEl =
      (wrapper.closest('#tech-stack') as HTMLElement | null) ?? wrapper.parentElement;
    if (!hostEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = Math.max(hostEl.clientWidth, 320);
    let height = Math.max(hostEl.clientHeight, 480);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = Math.max(hostEl.clientWidth, 320);
      height = Math.max(hostEl.clientHeight, 480);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resizeCanvas();

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(hostEl);

    let activeBubbles: ActiveBubble[] = [];
    let rafId = 0;
    let lastTime = 0;
    let burstElapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      burstElapsed += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;

      for (let i = 0; i < activeBubbles.length; i += 1) {
        const b = activeBubbles[i];
        if (b.done) continue;

        if (burstElapsed < b.delaySec) {
          aliveCount += 1;
          continue;
        }

        b.ageSec += dt;
        const speedBoost = 1 + Math.min(b.ageSec * 0.16, 0.45);
        b.y -= b.velocityY * speedBoost * dt;

        if (b.y < -b.radius * 2.5) {
          b.done = true;
          continue;
        }

        aliveCount += 1;

        const wobbleX = Math.sin(b.ageSec * b.swayFreq + b.swayPhase) * b.swayAmp;
        const entryFade = Math.min(b.ageSec / 0.22, 1);
        const topExitZone = height * 0.24;
        const exitFade = b.y < topExitZone ? Math.max(0, b.y / topExitZone) : 1;

        drawBubbleParticle(ctx, b, b.x + wobbleX, b.y, b.opacity * entryFade * exitFade);
      }

      wrapper.dataset.activeBubbles = String(aliveCount);

      if (aliveCount > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        wrapper.dataset.burstState = 'idle';
        ctx.clearRect(0, 0, width, height);
      }
    };

    const triggerBurst = () => {
      if (prefersReducedMotion) return;

      resizeCanvas();
      const count = width < 768 ? 54 : 110;
      const specs = createRandomBubbleBurst(count, width, height);

      activeBubbles = specs.map((spec) => ({
        ...spec,
        y: spec.startY,
        ageSec: 0,
        done: false,
      }));

      burstElapsed = 0;
      lastTime = performance.now();
      wrapper.dataset.burstState = 'bursting';
      wrapper.dataset.lastBurstCount = String(count);
      wrapper.dataset.activeBubbles = String(count);

      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(tick);
    };

    const handleReset = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      activeBubbles = [];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      wrapper.dataset.burstState = 'idle';
      wrapper.dataset.activeBubbles = '0';
    };

    hostEl.addEventListener('tech-bubble-burst', triggerBurst);
    hostEl.addEventListener('tech-bubble-reset', handleReset);

    if (autoTrigger) {
      triggerBurst();
    }

    return () => {
      hostEl.removeEventListener('tech-bubble-burst', triggerBurst);
      hostEl.removeEventListener('tech-bubble-reset', handleReset);
      resizeObserver.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [autoTrigger]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid={testId}
      data-burst-state="idle"
      data-last-burst-count="0"
      data-active-bubbles="0"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
