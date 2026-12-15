'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  DEPTH_GAUGE_STOPS,
  HERO_BRAND_DOCK_CONFIG,
  LENIS_SCROLL_CONFIG,
} from '@/constants/navigation';
import type { OceanZoneState } from '@/types/GlobalTypes';
import {
  computeDepthMetrics,
  computeFishPose,
  computeSectionAnchoredDepth,
} from '@/utils/oceanDepth';
import {
  computeDockFlightStartPose,
  computeHeroBrandFlightPose,
  computeHeroBrandScale,
  resolveHeroBrandDockTarget,
  type HeroBrandPose,
} from '@/utils/heroBrandMorph';
import {
  applyHeroBrandPhaseDom,
  createScrollDomCache,
  measureLiveHeroBrandRects,
  syncCursorDepthDom,
  syncDepthGaugeDom,
  syncFishCompanionDom,
} from '@/utils/oceanScrollDom';

function measureSectionAnchors(
  container: HTMLElement,
  limitY: number,
): { anchors: number[]; rawTops: number[] } {
  const maxScroll = Math.max(limitY, 1);
  const currentScrollY = window.scrollY;
  const anchors: number[] = [];
  const rawTops: number[] = [];

  DEPTH_GAUGE_STOPS.forEach((stop, index) => {
    if (index === 0) {
      anchors.push(0);
      rawTops.push(0);
      return;
    }

    const sectionEl = container.querySelector<HTMLElement>(stop.href);
    const prevAnchor = anchors[index - 1] ?? 0;
    const prevRawTop = rawTops[index - 1] ?? 0;
    if (!sectionEl) {
      const fallbackY = Math.round((index / Math.max(DEPTH_GAUGE_STOPS.length - 1, 1)) * maxScroll);
      const safeFallback = Math.max(prevAnchor + 1, Math.min(fallbackY, maxScroll));
      anchors.push(safeFallback);
      rawTops.push(Math.max(prevRawTop + 1, fallbackY));
      return;
    }

    const rawTop = Math.round(sectionEl.getBoundingClientRect().top + currentScrollY);
    const clampedTop = Math.min(Math.max(rawTop, prevAnchor + 1), maxScroll);
    anchors.push(clampedTop);
    rawTops.push(Math.max(rawTop, prevRawTop + 1));
  });

  return { anchors, rawTops };
}

function registerSectionAnimations(container: HTMLElement): void {
  const techSection = container.querySelector<HTMLElement>('#tech-stack');
  const techBubbleWraps = gsap.utils.toArray<HTMLElement>('.tech-bubble-wrap');
  const techFloatInners = gsap.utils.toArray<HTMLElement>('.tech-bubble-float');

  if (techSection && techBubbleWraps.length > 0) {
    gsap.fromTo(
      techBubbleWraps,
      { y: 260, opacity: 0, scale: 0.78 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1.05,
        stagger: { each: 0.075, from: 'random' },
        ease: 'back.out(1.2)',
        scrollTrigger: {
          trigger: techSection,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
          onEnter: () => techSection.dispatchEvent(new CustomEvent('tech-bubble-burst')),
          onEnterBack: () => techSection.dispatchEvent(new CustomEvent('tech-bubble-burst')),
          onLeaveBack: () => techSection.dispatchEvent(new CustomEvent('tech-bubble-reset')),
        },
      },
    );
  }

  techFloatInners.forEach((floatEl, idx) => {
    const amp = Number(floatEl.dataset.floatAmp || 8);
    const duration = Number(floatEl.dataset.floatDuration || 3.0);
    const delay = Number(floatEl.dataset.floatDelay || idx * 0.25);
    gsap.fromTo(
      floatEl,
      { y: -amp },
      {
        y: amp,
        duration,
        delay,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      },
    );
  });

  const certCards = gsap.utils.toArray<HTMLElement>('.cert-interlace-card');
  certCards.forEach((card) => {
    const fromX = card.dataset.side === 'left' ? -56 : 56;
    gsap.fromTo(
      card,
      { x: fromX, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.78,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 92%',
          toggleActions: 'play none play none',
          invalidateOnRefresh: true,
        },
      },
    );
  });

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
      { y: 44, opacity: 0 },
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

  const ambientFishLanes = gsap.utils.toArray<HTMLElement>('.ambient-fish-lane');
  ambientFishLanes.forEach((lane) => {
    const boostPx = Number(lane.dataset.boost || 140);
    gsap.fromTo(
      lane,
      { x: -boostPx * 0.45 },
      {
        x: boostPx,
        ease: 'none',
        scrollTrigger: {
          trigger: lane,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      },
    );
  });

  const abyssEls = gsap.utils.toArray<HTMLElement>('.abyss-reveal');
  if (abyssEls.length > 0) {
    gsap.fromTo(
      abyssEls,
      { y: 34, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.78,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#contact',
          start: 'top 92%',
          toggleActions: 'play none play none',
          invalidateOnRefresh: true,
        },
      },
    );
  }
}

export function useOceanScroll(onScrollReady?: () => void) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const domCacheRef = useRef(createScrollDomCache());
  const onScrollReadyRef = useRef(onScrollReady);
  const prevScrollYRef = useRef(0);
  const lastFacingRef = useRef<1 | -1>(1);
  const smoothedTiltRef = useRef(0);
  const sectionAnchorsRef = useRef<number[]>([]);
  const rawSectionTopsRef = useRef<number[]>([]);
  const brandDockedTargetRef = useRef(false);
  const brandFlightTweenRef = useRef<gsap.core.Tween | null>(null);
  const brandFlightPoseRef = useRef<HeroBrandPose | null>(null);
  const prefersReducedMotionRef = useRef(false);
  const latestTelemetryRef = useRef({
    railProgress: 0,
    depthMeters: 0,
    progress: 0,
  });
  const preloaderDoneRef = useRef(false);
  const heroRevealedRef = useRef(false);

  const [oceanZone, setOceanZone] = useState<OceanZoneState>(() => {
    const initial = computeDepthMetrics(0);
    return {
      zone: initial.zone,
      zoneLabel: initial.zoneLabel,
      isLightSurface: initial.isLightSurface,
    };
  });
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [isBrandDocked, setIsBrandDocked] = useState(false);
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);

  useEffect(() => {
    onScrollReadyRef.current = onScrollReady;
  }, [onScrollReady]);

  const refreshSectionAnchors = useCallback((limitOverride?: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const docLimit = Math.max(
      limitOverride ?? document.documentElement.scrollHeight - window.innerHeight,
      1,
    );
    const measured = measureSectionAnchors(container, docLimit);
    sectionAnchorsRef.current = measured.anchors;
    rawSectionTopsRef.current = measured.rawTops;
  }, []);

  const syncHeroBrandFlight = useCallback((scrollY: number) => {
    const domCache = domCacheRef.current;
    const rects = measureLiveHeroBrandRects(domCache);
    if (!rects) return;

    const shouldDock = resolveHeroBrandDockTarget(
      scrollY,
      rects.heroRect.top,
      rects.navRect.top,
      brandDockedTargetRef.current,
    );

    if (prefersReducedMotionRef.current) {
      brandFlightTweenRef.current?.kill();
      brandFlightTweenRef.current = null;
      brandFlightPoseRef.current = null;
      brandDockedTargetRef.current = shouldDock;
      applyHeroBrandPhaseDom(domCache, shouldDock ? 'docked' : 'hero', undefined, true);
      setIsBrandDocked((prev) => (prev === shouldDock ? prev : shouldDock));
      return;
    }

    if (shouldDock === brandDockedTargetRef.current) {
      if (!brandFlightTweenRef.current) {
        applyHeroBrandPhaseDom(domCache, shouldDock ? 'docked' : 'hero');
      }
      return;
    }

    brandDockedTargetRef.current = shouldDock;
    brandFlightTweenRef.current?.kill();

    const targetScale = computeHeroBrandScale(rects.heroRect.fontSize, rects.navRect.fontSize);
    const startPose: HeroBrandPose =
      brandFlightPoseRef.current ??
      (shouldDock
        ? computeDockFlightStartPose(rects.heroRect, rects.navRect)
        : {
            x: rects.navRect.left,
            y: rects.navRect.top,
            scale: targetScale,
          });

    if (!shouldDock) {
      setIsBrandDocked(false);
    }

    brandFlightPoseRef.current = startPose;
    applyHeroBrandPhaseDom(domCache, 'morphing', startPose);

    const progressProxy = { t: 0 };
    brandFlightTweenRef.current = gsap.to(progressProxy, {
      t: 1,
      duration: HERO_BRAND_DOCK_CONFIG.flightDurationSec,
      ease: 'power3.out',
      onUpdate: () => {
        const liveRects = measureLiveHeroBrandRects(domCache);
        if (!liveRects) return;
        const liveScale = computeHeroBrandScale(
          liveRects.heroRect.fontSize,
          liveRects.navRect.fontSize,
        );
        const endPose: HeroBrandPose = shouldDock
          ? {
              x: liveRects.navRect.left,
              y: liveRects.navRect.top,
              scale: liveScale,
            }
          : {
              x: liveRects.heroRect.left,
              y: liveRects.heroRect.top,
              scale: 1,
            };

        const nextPose = computeHeroBrandFlightPose(startPose, endPose, progressProxy.t);
        brandFlightPoseRef.current = nextPose;
        applyHeroBrandPhaseDom(domCache, 'morphing', nextPose);
      },
      onComplete: () => {
        brandFlightTweenRef.current = null;
        brandFlightPoseRef.current = null;
        applyHeroBrandPhaseDom(domCache, shouldDock ? 'docked' : 'hero');
        setIsBrandDocked(shouldDock);
      },
    });
  }, []);

  const commitOceanTelemetry = useCallback(
    (scrollY: number, limitY: number) => {
      const maxScroll = Math.max(limitY, 1);
      if (sectionAnchorsRef.current.length !== DEPTH_GAUGE_STOPS.length) {
        refreshSectionAnchors(maxScroll);
      }

      const progress = scrollY / maxScroll;
      const velocity = scrollY - prevScrollYRef.current;
      prevScrollYRef.current = scrollY;

      const anchored = computeSectionAnchoredDepth(
        scrollY,
        progress,
        sectionAnchorsRef.current,
        DEPTH_GAUGE_STOPS,
        window.innerHeight,
        rawSectionTopsRef.current,
      );

      latestTelemetryRef.current = {
        railProgress: anchored.railProgress,
        depthMeters: anchored.depthMeters,
        progress: anchored.progress,
      };

      const rawPose = computeFishPose(
        progress,
        velocity,
        window.innerWidth,
        window.innerHeight,
        lastFacingRef.current,
      );
      lastFacingRef.current = rawPose.facing;
      smoothedTiltRef.current += (rawPose.tiltDeg - smoothedTiltRef.current) * 0.28;

      const domCache = domCacheRef.current;
      syncDepthGaugeDom(domCache, anchored.railProgress, anchored.depthMeters);
      syncFishCompanionDom(
        domCache,
        {
          ...rawPose,
          tiltDeg: Number(smoothedTiltRef.current.toFixed(1)),
        },
        anchored.depthMeters,
      );
      syncCursorDepthDom(domCache, anchored.progress);
      syncHeroBrandFlight(scrollY);

      setOceanZone((prev) =>
        prev.zone === anchored.zone && prev.isLightSurface === anchored.isLightSurface
          ? prev
          : {
              zone: anchored.zone,
              zoneLabel: anchored.zoneLabel,
              isLightSurface: anchored.isLightSurface,
            },
      );
      setActiveSectionId((prev) =>
        prev === anchored.activeSectionId ? prev : anchored.activeSectionId,
      );
    },
    [refreshSectionAnchors, syncHeroBrandFlight],
  );

  const handleLayoutChange = useCallback(() => {
    lenisRef.current?.resize();
    ScrollTrigger.refresh();
    ScrollTrigger.update();
    const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const activeLimit = lenisRef.current?.limit || docLimit;
    refreshSectionAnchors(activeLimit);
    commitOceanTelemetry(lenisRef.current?.scroll ?? window.scrollY, activeLimit);
  }, [commitOceanTelemetry, refreshSectionAnchors]);

  const handleModalOpenChange = useCallback((isOpen: boolean) => {
    if (isOpen) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      window.requestAnimationFrame(() => {
        const { railProgress, depthMeters } = latestTelemetryRef.current;
        syncDepthGaugeDom(domCacheRef.current, railProgress, depthMeters);
      });
    } else if (preloaderDoneRef.current) {
      document.documentElement.style.overflow = '';
      lenisRef.current?.start();
    }
  }, []);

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

  const handlePreloaderComplete = useCallback(() => {
    preloaderDoneRef.current = true;
    handlePreloaderReveal();
    setIsPreloaderDone(true);
    document.documentElement.style.overflow = '';
    lenisRef.current?.start();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
        ScrollTrigger.update();
        const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const activeLimit = lenisRef.current?.limit || docLimit;
        refreshSectionAnchors(activeLimit);
        commitOceanTelemetry(lenisRef.current?.scroll ?? window.scrollY, activeLimit);
      });
    });
  }, [commitOceanTelemetry, handlePreloaderReveal, refreshSectionAnchors]);

  const handleNavigate = useCallback(
    (targetSelector: string) => {
      const targetEl = document.querySelector<HTMLElement>(targetSelector);
      if (!targetEl) return;

      const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      refreshSectionAnchors(lenisRef.current?.limit || docLimit);

      const lenis = lenisRef.current;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (lenis && !prefersReducedMotion) {
        lenis.start();
        lenis.scrollTo(targetEl, {
          offset: 0,
          duration: LENIS_SCROLL_CONFIG.navigateDurationSec,
        });
      } else {
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [refreshSectionAnchors],
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    gsap.registerPlugin(ScrollTrigger);

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    prefersReducedMotionRef.current = prefersReducedMotion;
    let isEffectActive = true;
    if (!preloaderDoneRef.current) {
      document.documentElement.style.overflow = 'hidden';
      if (!prefersReducedMotion && !heroRevealedRef.current) {
        gsap.set(container.querySelectorAll('.hero-animate'), { y: 26, opacity: 0 });
      }
    }

    let lenis: Lenis | null = null;
    let onGsapTick: ((time: number) => void) | null = null;
    let onLenisScroll: ((instance: Lenis) => void) | null = null;
    let reducedMotionRaf: number | null = null;
    let handleReducedMotionScroll: (() => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: LENIS_SCROLL_CONFIG.lerp,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: LENIS_SCROLL_CONFIG.wheelMultiplier,
        touchMultiplier: LENIS_SCROLL_CONFIG.touchMultiplier,
        anchors: false,
      });
      lenisRef.current = lenis;

      lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);

      if (!preloaderDoneRef.current) {
        lenis.stop();
        document.documentElement.style.overflow = 'hidden';
      }

      onLenisScroll = (instance: Lenis) => {
        ScrollTrigger.update();
        commitOceanTelemetry(instance.scroll, Math.max(instance.limit, 1));
      };
      lenis.on('scroll', onLenisScroll);

      onGsapTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onGsapTick, false, true);
      gsap.ticker.lagSmoothing(0);
    } else {
      handleReducedMotionScroll = () => {
        if (reducedMotionRaf !== null) return;
        reducedMotionRaf = window.requestAnimationFrame(() => {
          reducedMotionRaf = null;
          ScrollTrigger.update();
          const docLimit = Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1,
          );
          commitOceanTelemetry(window.scrollY, docLimit);
        });
      };
      window.addEventListener('scroll', handleReducedMotionScroll, { passive: true });
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return;
      registerSectionAnimations(container);
    }, container);

    const syncAnchorsAndTelemetry = () => {
      lenis?.resize();
      if (preloaderDoneRef.current) {
        ScrollTrigger.refresh();
        ScrollTrigger.update();
      }
      const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const activeLimit = lenis?.limit || docLimit;
      refreshSectionAnchors(activeLimit);
      commitOceanTelemetry(lenis?.scroll ?? window.scrollY, activeLimit);
    };

    const initTimer = window.setTimeout(() => {
      syncAnchorsAndTelemetry();
      onScrollReadyRef.current?.();
    }, 60);
    window.addEventListener('load', syncAnchorsAndTelemetry);
    document.fonts?.ready.then(() => {
      if (isEffectActive) {
        syncAnchorsAndTelemetry();
      }
    });

    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(syncAnchorsAndTelemetry, 160);
    };
    window.addEventListener('resize', handleResize);

    let lastContainerHeight = container.scrollHeight;
    const containerResizeObserver = new ResizeObserver(() => {
      const nextHeight = container.scrollHeight;
      if (nextHeight === lastContainerHeight) return;
      lastContainerHeight = nextHeight;
      handleResize();
    });
    containerResizeObserver.observe(container);

    return () => {
      isEffectActive = false;
      window.clearTimeout(initTimer);
      window.clearTimeout(resizeTimer);
      if (reducedMotionRaf !== null) {
        window.cancelAnimationFrame(reducedMotionRaf);
      }
      containerResizeObserver.disconnect();
      window.removeEventListener('load', syncAnchorsAndTelemetry);
      window.removeEventListener('resize', handleResize);
      if (handleReducedMotionScroll) {
        window.removeEventListener('scroll', handleReducedMotionScroll);
      }
      if (onGsapTick) {
        gsap.ticker.remove(onGsapTick);
        gsap.ticker.lagSmoothing(500, 33);
      }
      if (lenis && onLenisScroll) {
        lenis.off('scroll', onLenisScroll);
      }
      brandFlightTweenRef.current?.kill();
      brandFlightTweenRef.current = null;
      brandFlightPoseRef.current = null;
      ctx.revert();
      lenis?.destroy();
      lenisRef.current = null;
      document.documentElement.style.overflow = '';
    };
  }, [commitOceanTelemetry, refreshSectionAnchors]);

  return {
    scrollContainerRef,
    oceanZone,
    activeSectionId,
    isBrandDocked,
    isPreloaderDone,
    handleLayoutChange,
    handleModalOpenChange,
    handlePreloaderReveal,
    handlePreloaderComplete,
    handleNavigate,
  };
}
