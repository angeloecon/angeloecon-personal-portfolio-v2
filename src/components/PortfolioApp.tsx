'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type LocomotiveScroll from 'locomotive-scroll';

import { Navbar } from './Navbar';
import { OceanFishCompanion } from './OceanFishCompanion';
import { DepthCursorOverlay } from './DepthCursorOverlay';
import { OceanPreloader } from './OceanPreload';
import { HeroSection } from './HeroSection';
import { TechStackSection } from './TechStackSection';
import { CertificatesSection } from './CertificatesSection';
import { JourneySection } from './JourneySection';
import { GallerySection } from './GallerySection';
import { ContactFooterSection } from './ContactFooterSection';
import {
  computeDepthMetrics,
  computeFishPose,
  type DepthMetrics,
  type FishPose,
} from '../utils/oceanMath';

const THEME_STORAGE_KEY = 'pelagic-theme';
const THEME_CHANGE_EVENT = 'pelagic-theme-change';
let inMemoryTheme: 'light' | 'dark' | null = null;

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

function getClientTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage restrictions
  }
  return inMemoryTheme ?? 'light';
}

function getServerTheme(): 'light' | 'dark' {
  return 'light';
}

export function PortfolioApp() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const locoRef = useRef<LocomotiveScroll | null>(null);
  const prevScrollYRef = useRef(0);
  const lastFacingRef = useRef<1 | -1>(1);
  const lastUiSyncRef = useRef(0);

  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);
  const [depth, setDepth] = useState<DepthMetrics>(() => computeDepthMetrics(0));
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);
  const preloaderDoneRef = useRef(false);
  const heroRevealedRef = useRef(false);
  const [fishPose, setFishPose] = useState<FishPose>(() =>
    computeFishPose(0, 0, 1440, 900, 1),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    const nextTheme = getClientTheme() === 'light' ? 'dark' : 'light';
    inMemoryTheme = nextTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage restrictions
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  // Sync ocean depth metrics & fish companion pose from current scroll position
  const updateOceanTelemetry = useCallback((scrollY: number, limitY: number, force = false) => {
    const now = performance.now();
    if (!force && now - lastUiSyncRef.current < 32) {
      return;
    }
    lastUiSyncRef.current = now;

    const maxScroll = Math.max(limitY, 1);
    const progress = scrollY / maxScroll;
    const velocity = scrollY - prevScrollYRef.current;
    prevScrollYRef.current = scrollY;

    const nextDepth = computeDepthMetrics(progress);
    const nextPose = computeFishPose(
      progress,
      velocity,
      window.innerWidth,
      window.innerHeight,
      lastFacingRef.current,
    );
    lastFacingRef.current = nextPose.facing;

    setDepth((prev) =>
      prev.depthMeters === nextDepth.depthMeters && prev.zone === nextDepth.zone
        ? prev
        : nextDepth,
    );
    setFishPose(nextPose);
  }, []);

  // Refresh Locomotive Scroll v5 + GSAP ScrollTrigger after dynamic layout changes (e.g. gallery filtering)
  const handleLayoutChange = useCallback(() => {
    locoRef.current?.resize();
    ScrollTrigger.refresh();
  }, []);

  // Pause Locomotive Scroll & lock native scroll while a top-level portal modal is open
  const handleModalOpenChange = useCallback((isOpen: boolean) => {
    if (isOpen) {
      locoRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else if (preloaderDoneRef.current) {
      locoRef.current?.start();
      document.documentElement.style.overflow = '';
    }
  }, []);

  // Begin Hero entrance seamlessly as the Preloader curtain wipes upward
  const handlePreloaderReveal = useCallback(() => {
    if (heroRevealedRef.current) return;
    heroRevealedRef.current = true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const container = scrollContainerRef.current;
    if (!container) return;

    const heroEls = container.querySelectorAll('.hero-animate');
    if (prefersReducedMotion) {
      gsap.set(heroEls, { y: 0, opacity: 1, clearProps: 'transform,opacity' });
    } else {
      gsap.fromTo(
        heroEls,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          delay: 0.14,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }
  }, []);

  // Unlock Locomotive Scroll cleanly after Preloader curtain exits (deferred refresh avoids same-frame flicker)
  const handlePreloaderComplete = useCallback(() => {
    preloaderDoneRef.current = true;
    handlePreloaderReveal();
    setIsPreloaderDone(true);
    document.documentElement.style.overflow = '';
    locoRef.current?.start();
    window.requestAnimationFrame(() => {
      locoRef.current?.resize();
      ScrollTrigger.refresh();
    });
  }, [handlePreloaderReveal]);

  // Smooth navigation handler shared by Top Bar, Hero CTAs, and Footer links
  const handleNavigate = useCallback((targetSelector: string) => {
    const targetEl = document.querySelector<HTMLElement>(targetSelector);
    if (!targetEl) return;

    const loco = locoRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (loco && !prefersReducedMotion) {
      loco.scrollTo(targetEl, {
        offset: -64,
        duration: 0.85,
      });
    } else {
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    gsap.registerPlugin(ScrollTrigger);

    // Lock native scroll immediately while the initial Ocean Preloader is visible
    if (!preloaderDoneRef.current) {
      document.documentElement.style.overflow = 'hidden';
    }

    let isDisposed = false;
    let cleanup: (() => void) | undefined;

    const initScroll = async () => {
      // Dynamic import keeps locomotive-scroll out of Next.js SSR module evaluation
      const { default: LocomotiveScrollCtor } = await import('locomotive-scroll');
      if (isDisposed) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Initialize Locomotive Scroll v5 (Lenis-powered native smooth scroll)
      const locoScroll = new LocomotiveScrollCtor({
        lenisOptions: {
          lerp: 0.14,
          wheelMultiplier: 1.2,
          smoothWheel: !prefersReducedMotion,
        },
        scrollCallback: ({ scroll, limit }) => {
          ScrollTrigger.update();
          updateOceanTelemetry(scroll, limit);
        },
      });
      locoRef.current = locoScroll;

      // Keep Locomotive Scroll paused while the initial Ocean Preloader is visible
      if (!preloaderDoneRef.current) {
        locoScroll.stop();
        document.documentElement.style.overflow = 'hidden';
      }

      // Fallback native scroll listener (e.g. reduced-motion or native touch scroll)
      const handleNativeScroll = () => {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        updateOceanTelemetry(window.scrollY, Math.max(docHeight, 1));
      };
      window.addEventListener('scroll', handleNativeScroll, { passive: true });

      // Register all section GSAP animations inside a clean gsap.context
      // Locomotive Scroll v5 scrolls natively on window, so GSAP ScrollTrigger works directly without scrollerProxy.
      const ctx = gsap.context(() => {
        if (prefersReducedMotion) return;

        // Hold Hero entrance until Ocean Preloader finishes its exit transition
        if (!preloaderDoneRef.current) {
          gsap.set('.hero-animate', { y: 26, opacity: 0 });
        }

        // Tech Stack Rushing Glassmorphic Bubbles (Stagger Entrance + Dramatic -260px..-500px Scrub Parallax)
        const bubbleWraps = gsap.utils.toArray<HTMLElement>('.tech-bubble-wrap');
        const bubbleInners = gsap.utils.toArray<HTMLElement>('.tech-bubble-inner');
        if (bubbleInners.length > 0) {
          gsap.from(bubbleInners, {
            y: 72,
            opacity: 0,
            scale: 0.86,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'opacity,scale,transform',
            scrollTrigger: {
              trigger: '#tech-stack',
              start: 'top 80%',
              once: true,
            },
          });
        }

        bubbleWraps.forEach((bubbleEl, index) => {
          const travelY = Number(bubbleEl.dataset.travel || -340);
          const wobbleX = Number(bubbleEl.dataset.wobble || 18);
          const startY = 85 + (index % 3) * 35;

          gsap.fromTo(
            bubbleEl,
            { y: startY, x: -wobbleX * 0.5 },
            {
              y: travelY,
              x: wobbleX,
              ease: 'none',
              scrollTrigger: {
                trigger: '#tech-stack',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          );
        });

        // Certificates Alternating Left/Right Interlacing Reveal
        const certCards = gsap.utils.toArray<HTMLElement>('.cert-interlace-card');
        certCards.forEach((card) => {
          const fromX = card.dataset.side === 'left' ? -68 : 68;
          gsap.from(card, {
            x: fromX,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          });
        });

        // Journey Scroll-Tracked Glowing Rail + Reversible Center-Viewport Sequential Card Reveals
        const timelineTrack = container.querySelector<HTMLElement>('[data-testid="journey-timeline-track"]');
        const trackerLine = container.querySelector<HTMLElement>('[data-testid="journey-tracker-line"]');
        const trackerDot = container.querySelector<HTMLElement>('[data-testid="journey-tracker-dot"]');

        if (timelineTrack && trackerLine) {
          gsap.fromTo(
            trackerLine,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timelineTrack,
                start: 'top 58%',
                end: 'bottom 58%',
                scrub: true,
              },
            },
          );
        }

        if (timelineTrack && trackerDot) {
          gsap.fromTo(
            trackerDot,
            { y: 0 },
            {
              y: () => Math.max(timelineTrack.offsetHeight - 28, 0),
              ease: 'none',
              scrollTrigger: {
                trigger: timelineTrack,
                start: 'top 58%',
                end: 'bottom 58%',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        const milestones = gsap.utils.toArray<HTMLElement>('.journey-milestone');
        milestones.forEach((milestone) => {
          gsap.fromTo(
            milestone,
            {
              y: 44,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: 0.62,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: milestone,
                start: 'top 58%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });

        // Deep Sea Contact & Footer Gentle Abyssal Rise + Leviathan Parallax Glide
        const abyssEls = gsap.utils.toArray<HTMLElement>('.abyss-reveal');
        if (abyssEls.length > 0) {
          gsap.from(abyssEls, {
            y: 34,
            opacity: 0,
            duration: 0.8,
            stagger: 0.14,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '#contact',
              start: 'top 88%',
              once: true,
            },
          });
        }

        const leviathanEl = container.querySelector<HTMLElement>('.abyss-leviathan-parallax');
        if (leviathanEl) {
          gsap.fromTo(
            leviathanEl,
            { xPercent: -7, y: 54 },
            {
              xPercent: 7,
              y: -48,
              ease: 'none',
              scrollTrigger: {
                trigger: '#contact',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.4,
              },
            },
          );
        }
      }, container);

      // Initial refresh after layout settles
      const initTimer = window.setTimeout(() => {
        locoScroll.resize();
        ScrollTrigger.refresh();
        const docLimit = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1,
        );
        updateOceanTelemetry(
          locoScroll.lenisInstance?.scroll ?? window.scrollY,
          locoScroll.lenisInstance?.limit || docLimit,
          true,
        );
      }, 150);

      let resizeTimer = 0;
      const handleResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          locoScroll.resize();
          ScrollTrigger.refresh();
        }, 160);
      };
      window.addEventListener('resize', handleResize);

      cleanup = () => {
        window.clearTimeout(initTimer);
        window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleNativeScroll);
        ctx.revert();
        locoScroll.destroy();
        locoRef.current = null;
      };
    };

    void initScroll();

    return () => {
      isDisposed = true;
      document.documentElement.style.overflow = '';
      cleanup?.();
    };
  }, [updateOceanTelemetry]);

  return (
    <div
      data-ocean-zone={depth.zone}
      data-depth-meters={depth.depthMeters}
      data-theme={theme}
      className="relative min-h-screen"
    >
      {/* Persistent Top Navigation Bar with Sun/Moon Light/Dark Toggle */}
      <Navbar
        isLightSurface={depth.isLightSurface}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      {/* Persistent Animated Ocean Fish Companion */}
      <OceanFishCompanion pose={fishPose} depthMeters={depth.depthMeters} />

      {/* Initial Ocean Preloader (Portaled to document.body at z-10000 outside Locomotive Scroll) */}
      {!isPreloaderDone && (
        <OceanPreloader
          theme={theme}
          onRevealStart={handlePreloaderReveal}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* Top-Level Depth-Adaptive Custom Mouse Pointer & Deep-Sea Flashlight (Portaled to document.body) */}
      <DepthCursorOverlay
        scrollProgress={depth.progress}
        isLightSurface={depth.isLightSurface}
        theme={theme}
      />

      {/* Main Ocean Depth Container spanning Surface -> Abyss */}
      <main
        ref={scrollContainerRef}
        className={`${
          theme === 'dark' ? 'ocean-depth-canvas-dark' : 'ocean-depth-canvas'
        } relative w-full overflow-hidden transition-[background] duration-500`}
      >
        <HeroSection theme={theme} onNavigate={handleNavigate} />
        <TechStackSection />
        <CertificatesSection onModalOpenChange={handleModalOpenChange} />
        <JourneySection />
        <GallerySection
          onLayoutChange={handleLayoutChange}
          onModalOpenChange={handleModalOpenChange}
        />
        <ContactFooterSection onNavigate={handleNavigate} />
      </main>
    </div>
  );
}
