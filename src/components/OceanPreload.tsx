'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import { computePreloaderWaveOffset } from '../utils/oceanMath';

interface OceanPreloaderProps {
  theme: 'light' | 'dark';
  onRevealStart?: () => void;
  onComplete: () => void;
}

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface CanvasBubble {
  xNorm: number; // Normalized horizontal anchor (0..1)
  y: number; // Current vertical position in CSS px
  radius: number; // Bubble radius in CSS px
  speed: number; // Upward velocity in CSS px / sec
  swayAmp: number; // Horizontal sine amplitude in CSS px
  swayFreq: number; // Radians / sec
  phase: number; // Initial phase offset
  maxAlpha: number; // Peak opacity
  depth: number; // 0 (far) .. 1 (near)
}

/**
 * Deterministic seeded PRNG so bubble distribution is organic yet consistent across loads.
 */
function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Top-Level Ocean Preloader (Portaled to document.body outside Locomotive Scroll):
 * - Drives the 0% -> 100% counter, hairline bar, and rising wave fill directly via refs
 *   (zero React re-renders per frame).
 * - Renders smoothly rising, sinusoidal-swaying ocean bubbles on a single DPR-aware 2D canvas
 *   using clamped delta-time RAF physics for lag-free 60/120fps motion.
 */
export function OceanPreloader({ theme, onRevealStart, onComplete }: OceanPreloaderProps) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const waterLayerRef = useRef<HTMLDivElement | null>(null);
  const percentTextRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const bubbleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Continuous 60/120fps RAF Canvas Bubble Stream (single GPU layer, true sine buoyancy)
  useEffect(() => {
    if (!isClient) return;
    const canvas = bubbleCanvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize 32 multi-depth bubbles pre-distributed vertically so motion is live immediately
    const rand = createSeededRandom(4207);
    const bubbleCount = 32;
    const bubbles: CanvasBubble[] = Array.from({ length: bubbleCount }, (_, idx) => {
      const depth = idx < 10 ? 0.25 + rand() * 0.25 : idx < 22 ? 0.5 + rand() * 0.25 : 0.75 + rand() * 0.25;
      const radius = 3 + depth * 10 + rand() * 3.5;
      // Spread initial vertical positions from slightly above bottom to across the viewport
      const startY = height * (0.15 + rand() * 1.05);
      return {
        xNorm: 0.04 + (idx / bubbleCount) * 0.92 + (rand() - 0.5) * 0.04,
        y: startY,
        radius,
        speed: 120 + depth * 170 + rand() * 45, // px/sec upward buoyancy
        swayAmp: 6 + depth * 14 + rand() * 6,
        swayFreq: 1.4 + rand() * 1.5,
        phase: rand() * Math.PI * 2,
        maxAlpha: 0.34 + depth * 0.48,
        depth,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      // Clamped delta-time prevents big position jumps if initial page hydration hiccups
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const isDarkMode = themeRef.current === 'dark';
      const rimRgb = isDarkMode ? '160, 240, 255' : '212, 252, 255';
      const fillRgb = isDarkMode ? '56, 208, 238' : '96, 236, 252';

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];

        // Gentle upward buoyant acceleration as the bubble nears the top
        const heightProgress = 1 - Math.max(0, Math.min(1, b.y / height));
        const currentSpeed = b.speed * (0.9 + heightProgress * 0.32);
        b.y -= currentSpeed * dt;

        // Respawn seamlessly just below the bottom edge once fully past the top
        if (b.y < -b.radius * 2.5) {
          b.y = height + b.radius * 2 + rand() * (height * 0.22);
          b.phase = rand() * Math.PI * 2;
        }

        // Smooth fade-in near bottom edge and soft dissolve near top edge
        const bottomFade = Math.min(1, Math.max(0, (height + b.radius - b.y) / (height * 0.14)));
        const topFade = Math.min(1, Math.max(0, (b.y + b.radius) / (height * 0.16)));
        const alpha = b.maxAlpha * bottomFade * topFade;
        if (alpha <= 0.01) continue;

        // Pure continuous sinusoidal horizontal drift & subtle organic liquid wobble
        const swayPhase = elapsed * b.swayFreq + b.phase;
        const cx = b.xNorm * width + Math.sin(swayPhase) * b.swayAmp;
        const cy = b.y;
        const stretchX = 1 + Math.cos(swayPhase * 1.5) * 0.035;
        const stretchY = 1 / stretchX;
        const r = b.radius;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(stretchX, stretchY);

        // Translucent sea-glass body gradient
        const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.08, 0, 0, r);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.72).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(${fillRgb}, ${(alpha * 0.28).toFixed(3)})`);
        grad.addColorStop(0.75, `rgba(${fillRgb}, ${(alpha * 0.1).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rimRgb}, ${(alpha * 0.45).toFixed(3)})`);

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp luminous rim
        ctx.lineWidth = b.depth > 0.65 ? 1.1 : 0.8;
        ctx.strokeStyle = `rgba(${rimRgb}, ${(alpha * 0.62).toFixed(3)})`;
        ctx.stroke();

        // Specular light glint dot in upper-left quadrant
        if (r >= 5) {
          ctx.beginPath();
          ctx.ellipse(-r * 0.34, -r * 0.34, r * 0.22, r * 0.13, -0.55, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.88).toFixed(3)})`;
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isClient]);

  // GSAP Preloader Timeline (direct ref updates for zero React re-render overhead)
  useEffect(() => {
    if (!isClient) return;
    const overlay = overlayRef.current;
    if (!overlay) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progressState = { value: 0 };

    const applyProgress = (rawValue: number) => {
      const rounded = Math.round(rawValue);
      const waterOffset = computePreloaderWaveOffset(rawValue);

      if (waterLayerRef.current) {
        waterLayerRef.current.style.transform = `translate3d(0, ${waterOffset}%, 0)`;
      }
      if (percentTextRef.current) {
        percentTextRef.current.textContent = String(rounded);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(rawValue / 100).toFixed(4)})`;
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

    const tl = gsap.timeline();

    if (prefersReducedMotion) {
      tl.to(overlay, {
        opacity: 0,
        duration: 0.3,
        delay: 0.15,
        ease: 'power2.out',
        onStart: () => {
          applyProgress(100);
          triggerReveal();
        },
        onComplete: finish,
      });
    } else {
      // Silky 0% -> 100% counter & continuous sub-pixel rising wave fill (~1.3s)
      tl.to(progressState, {
        value: 100,
        duration: 1.3,
        ease: 'power2.inOut',
        onUpdate: () => {
          applyProgress(progressState.value);
        },
      });

      // Subtle editorial fade on typography as water crests 100%
      if (contentRef.current) {
        tl.to(
          contentRef.current,
          {
            y: -22,
            opacity: 0,
            duration: 0.28,
            ease: 'power2.in',
          },
          '+=0.06',
        );
      }

      // Clean GSAP upward curtain wipe revealing the sunlit/moonlit ocean surface
      tl.to(
        overlay,
        {
          yPercent: -108,
          duration: 0.56,
          ease: 'power4.inOut',
          onStart: triggerReveal,
          onComplete: finish,
        },
        '-=0.14',
      );
    }

    return () => {
      tl.kill();
    };
  }, [isClient, onRevealStart, onComplete]);

  if (!isClient) {
    return null;
  }

  const isDark = theme === 'dark';

  return createPortal(
    <div
      ref={overlayRef}
      data-testid="ocean-preloader"
      data-progress="0"
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio: 0%"
      className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center overflow-hidden ${
        isDark ? 'bg-[#030b1a]' : 'bg-[#041d34]'
      }`}
    >
      {/* Rising Multi-Wave Ocean Fill Layer (sub-pixel smooth via GSAP ref updates) */}
      <div
        ref={waterLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full will-change-transform"
        style={{
          transform: 'translate3d(0, 100%, 0)',
        }}
      >
        {/* Back Translucent Wave Crest */}
        <svg
          viewBox="0 0 1600 140"
          fill="none"
          preserveAspectRatio="none"
          className="preloader-wave-back absolute -top-[88px] -left-[8%] h-[104px] w-[116%]"
        >
          <path
            d="M0 72 C240 22, 460 118, 760 66 C1040 16, 1280 108, 1600 58 L1600 140 L0 140 Z"
            fill={isDark ? 'rgba(28, 148, 184, 0.45)' : 'rgba(66, 224, 242, 0.44)'}
          />
        </svg>

        {/* Front Luminous Wave Crest with Seafoam Rim */}
        <svg
          viewBox="0 0 1600 140"
          fill="none"
          preserveAspectRatio="none"
          className="preloader-wave-front absolute -top-[70px] -left-[8%] h-[88px] w-[116%]"
        >
          <path
            d="M0 64 C260 112, 520 18, 820 70 C1100 118, 1340 24, 1600 66 L1600 140 L0 140 Z"
            fill={isDark ? '#093f5c' : '#0a5e78'}
          />
          <path
            d="M0 64 C260 112, 520 18, 820 70 C1100 118, 1340 24, 1600 66"
            stroke="rgba(164, 248, 255, 0.55)"
            strokeWidth="2.5"
          />
        </svg>

        {/* Rising Ocean Water Body */}
        <div
          className={`relative h-full w-full overflow-hidden ${
            isDark
              ? 'bg-gradient-to-b from-[#093f5c] via-[#06243d] to-[#020a18]'
              : 'bg-gradient-to-b from-[#0a5e78] via-[#07425d] to-[#031b30]'
          }`}
        />
      </div>

      {/* Single DPR-Aware RAF Canvas for Ultra-Smooth Rising Ocean Bubbles */}
      <canvas
        ref={bubbleCanvasRef}
        aria-hidden="true"
        data-testid="preloader-bubbles"
        className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
      />

      {/* Centered Editorial Identity & Crisp 0% -> 100% Counter */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center px-6 text-center select-none"
      >
        <p className="font-mono text-xs tracking-[0.26em] uppercase text-[#8cebf8]">
          Surfacing
        </p>

        <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.35rem)] font-bold tracking-tight text-white">
          {PORTFOLIO_PROFILE.name}
        </h1>

        <div className="mt-7 flex items-baseline gap-1 font-mono text-4xl font-semibold tracking-tight text-[#dffbff] tabular-nums sm:text-5xl">
          <span ref={percentTextRef} data-testid="preloader-percent">
            0
          </span>
          <span className="text-xl text-[#6eeaf7] sm:text-2xl">%</span>
        </div>

        {/* Minimal Hairline Progress Track */}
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
    </div>,
    document.body,
  );
}
