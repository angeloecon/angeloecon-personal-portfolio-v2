'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type LocomotiveScroll from 'locomotive-scroll';
import { DEPTH_GAUGE_STOPS, DEPTH_RAIL_CONFIG } from '@/constants/navigation';
import type { DepthMetrics, FishPose } from '@/types/GlobalTypes';
import {
  computeDepthMetrics,
  computeFishPose,
  computeSectionAnchoredDepth,
} from '@/utils/oceanDepth';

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

function syncDepthGaugeDom(railProgress: number): void {
  const depthTrackEl = document.querySelector<HTMLElement>('[data-testid="depth-gauge-track"]');
  const depthMarkerEl = document.querySelector<HTMLElement>('[data-testid="depth-gauge-marker"]');
  const depthFillEl = document.querySelector<HTMLElement>('[data-testid="depth-gauge-fill"]');

  if (depthTrackEl && depthMarkerEl) {
    const trackHeight = depthTrackEl.offsetHeight || DEPTH_RAIL_CONFIG.heightPx;
    depthMarkerEl.style.transform = `translate3d(0, ${(railProgress * trackHeight).toFixed(2)}px, 0)`;
  }

  if (depthFillEl) {
    depthFillEl.style.transform = `scaleY(${railProgress.toFixed(4)})`;
  }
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
  const locoRef = useRef<LocomotiveScroll | null>(null);
  const onScrollReadyRef = useRef(onScrollReady);
  const prevScrollYRef = useRef(0);
  const lastFacingRef = useRef<1 | -1>(1);
  const sectionAnchorsRef = useRef<number[]>([]);
  const rawSectionTopsRef = useRef<number[]>([]);
  const rafPendingRef = useRef<number | null>(null);
  const latestScrollRef = useRef<{ scrollY: number; limitY: number }>({
    scrollY: 0,
    limitY: 1,
  });
  const preloaderDoneRef = useRef(false);
  const heroRevealedRef = useRef(false);

  const [depth, setDepth] = useState<DepthMetrics>(() => computeDepthMetrics(0));
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);
  const [fishPose, setFishPose] = useState<FishPose>(() =>
    computeFishPose(0, 0, 1440, 900, 1),
  );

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

      syncDepthGaugeDom(anchored.railProgress);

      const nextPose = computeFishPose(
        progress,
        velocity,
        window.innerWidth,
        window.innerHeight,
        lastFacingRef.current,
      );
      lastFacingRef.current = nextPose.facing;

      setDepth((prev) =>
        prev.depthMeters === anchored.depthMeters &&
        prev.zone === anchored.zone &&
        prev.isLightSurface === anchored.isLightSurface &&
        Math.abs(prev.progress - anchored.progress) < 0.002
          ? prev
          : {
              progress: anchored.progress,
              depthMeters: anchored.depthMeters,
              zone: anchored.zone,
              zoneLabel: anchored.zoneLabel,
              isLightSurface: anchored.isLightSurface,
            },
      );
      setActiveSectionId((prev) =>
        prev === anchored.activeSectionId ? prev : anchored.activeSectionId,
      );
      setFishPose(nextPose);
    },
    [refreshSectionAnchors],
  );

  const updateOceanTelemetry = useCallback(
    (scrollY: number, limitY: number, force = false) => {
      latestScrollRef.current = { scrollY, limitY };

      if (force) {
        if (rafPendingRef.current !== null) {
          window.cancelAnimationFrame(rafPendingRef.current);
          rafPendingRef.current = null;
        }
        commitOceanTelemetry(scrollY, limitY);
        return;
      }

      if (rafPendingRef.current !== null) return;
      rafPendingRef.current = window.requestAnimationFrame(() => {
        rafPendingRef.current = null;
        const { scrollY: latestY, limitY: latestLimit } = latestScrollRef.current;
        commitOceanTelemetry(latestY, latestLimit);
      });
    },
    [commitOceanTelemetry],
  );

  const handleLayoutChange = useCallback(() => {
    locoRef.current?.resize();
    ScrollTrigger.refresh();
    const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    refreshSectionAnchors(docLimit);
    updateOceanTelemetry(
      locoRef.current?.lenisInstance?.scroll ?? window.scrollY,
      locoRef.current?.lenisInstance?.limit || docLimit,
      true,
    );
  }, [refreshSectionAnchors, updateOceanTelemetry]);

  const handleModalOpenChange = useCallback((isOpen: boolean) => {
    if (isOpen) {
      locoRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else if (preloaderDoneRef.current) {
      locoRef.current?.start();
      document.documentElement.style.overflow = '';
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
    locoRef.current?.start();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        locoRef.current?.resize();
        ScrollTrigger.refresh();
        ScrollTrigger.update();
        const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const activeLimit = locoRef.current?.lenisInstance?.limit || docLimit;
        refreshSectionAnchors(activeLimit);
        updateOceanTelemetry(
          locoRef.current?.lenisInstance?.scroll ?? window.scrollY,
          activeLimit,
          true,
        );
      });
    });
  }, [handlePreloaderReveal, refreshSectionAnchors, updateOceanTelemetry]);

  const handleNavigate = useCallback(
    (targetSelector: string) => {
      const targetEl = document.querySelector<HTMLElement>(targetSelector);
      if (!targetEl) return;

      const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      refreshSectionAnchors(docLimit);

      const loco = locoRef.current;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (loco && !prefersReducedMotion) {
        loco.start();
        loco.scrollTo(targetEl, {
          offset: 0,
          duration: 0.85,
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
    if (!preloaderDoneRef.current) {
      document.documentElement.style.overflow = 'hidden';
      if (!prefersReducedMotion && !heroRevealedRef.current) {
        gsap.set(container.querySelectorAll('.hero-animate'), { y: 26, opacity: 0 });
      }
    }

    let isDisposed = false;
    let cleanup: (() => void) | undefined;

    const initScroll = async () => {
      const { default: LocomotiveScrollCtor } = await import('locomotive-scroll');
      if (isDisposed) return;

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
      locoScroll.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);

      if (!preloaderDoneRef.current) {
        locoScroll.stop();
        document.documentElement.style.overflow = 'hidden';
      }

      const handleNativeScroll = () => {
        ScrollTrigger.update();
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        updateOceanTelemetry(window.scrollY, Math.max(docHeight, 1));
      };
      window.addEventListener('scroll', handleNativeScroll, { passive: true });

      const ctx = gsap.context(() => {
        if (prefersReducedMotion) return;
        registerSectionAnimations(container);
      }, container);

      const syncAnchorsAndTelemetry = () => {
        locoScroll.resize();
        if (preloaderDoneRef.current) {
          ScrollTrigger.refresh();
          ScrollTrigger.update();
        }
        const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const activeLimit = locoScroll.lenisInstance?.limit || docLimit;
        refreshSectionAnchors(activeLimit);
        updateOceanTelemetry(
          locoScroll.lenisInstance?.scroll ?? window.scrollY,
          activeLimit,
          true,
        );
      };

      const initTimer = window.setTimeout(() => {
        syncAnchorsAndTelemetry();
        onScrollReadyRef.current?.();
      }, 60);
      window.addEventListener('load', syncAnchorsAndTelemetry);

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

      cleanup = () => {
        window.clearTimeout(initTimer);
        window.clearTimeout(resizeTimer);
        if (rafPendingRef.current !== null) {
          window.cancelAnimationFrame(rafPendingRef.current);
          rafPendingRef.current = null;
        }
        containerResizeObserver.disconnect();
        window.removeEventListener('load', syncAnchorsAndTelemetry);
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
  }, [refreshSectionAnchors, updateOceanTelemetry]);

  return {
    scrollContainerRef,
    depth,
    activeSectionId,
    fishPose,
    isPreloaderDone,
    handleLayoutChange,
    handleModalOpenChange,
    handlePreloaderReveal,
    handlePreloaderComplete,
    handleNavigate,
  };
}
