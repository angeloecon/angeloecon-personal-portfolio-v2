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
  resolveActiveDepthStop,
} from '@/utils/oceanDepth';

function registerDepthGaugeTriggers(
  container: HTMLElement,
  onSectionActive: (sectionId: string) => void,
): void {
  const depthTrackEl = document.querySelector<HTMLElement>('[data-testid="depth-gauge-track"]');
  const depthMarkerEl = document.querySelector<HTMLElement>('[data-testid="depth-gauge-marker"]');
  const depthFillEl = document.querySelector<HTMLElement>('[data-testid="depth-gauge-fill"]');

  if (depthTrackEl && depthMarkerEl) {
    gsap.fromTo(
      depthMarkerEl,
      { y: 0 },
      {
        y: () => depthTrackEl.offsetHeight || DEPTH_RAIL_CONFIG.heightPx,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
  }

  if (depthFillEl) {
    gsap.fromTo(
      depthFillEl,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      },
    );
  }

  DEPTH_GAUGE_STOPS.forEach((stop) => {
    const sectionEl = container.querySelector<HTMLElement>(stop.href);
    if (!sectionEl) return;
    ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 46%',
      end: 'bottom 46%',
      onEnter: () => onSectionActive(stop.id),
      onEnterBack: () => onSectionActive(stop.id),
    });
  });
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

  const sunkenShipEl = container.querySelector<HTMLElement>('.abyss-ship-parallax');
  if (sunkenShipEl) {
    gsap.fromTo(
      sunkenShipEl,
      { y: 42, xPercent: -2.2 },
      {
        y: -26,
        xPercent: 2.2,
        ease: 'none',
        scrollTrigger: {
          trigger: '#contact',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.3,
        },
      },
    );
  }
}

export function useOceanScroll() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const locoRef = useRef<LocomotiveScroll | null>(null);
  const prevScrollYRef = useRef(0);
  const lastFacingRef = useRef<1 | -1>(1);
  const lastUiSyncRef = useRef(0);
  const preloaderDoneRef = useRef(false);
  const heroRevealedRef = useRef(false);

  const [depth, setDepth] = useState<DepthMetrics>(() => computeDepthMetrics(0));
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [isPreloaderDone, setIsPreloaderDone] = useState(false);
  const [fishPose, setFishPose] = useState<FishPose>(() =>
    computeFishPose(0, 0, 1440, 900, 1),
  );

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
      prev.depthMeters === nextDepth.depthMeters &&
      prev.zone === nextDepth.zone &&
      Math.abs(prev.progress - nextDepth.progress) < 0.002
        ? prev
        : nextDepth,
    );
    setFishPose(nextPose);

    if (window.innerWidth < 768) {
      const nextStop = resolveActiveDepthStop(progress);
      setActiveSectionId((prev) => (prev === nextStop ? prev : nextStop));
    }
  }, []);

  const handleLayoutChange = useCallback(() => {
    locoRef.current?.resize();
    ScrollTrigger.refresh();
  }, []);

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
      locoRef.current?.resize();
      ScrollTrigger.refresh();
    });
  }, [handlePreloaderReveal]);

  const handleNavigate = useCallback((targetSelector: string) => {
    const targetEl = document.querySelector<HTMLElement>(targetSelector);
    if (!targetEl) return;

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
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    gsap.registerPlugin(ScrollTrigger);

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

      if (!preloaderDoneRef.current) {
        locoScroll.stop();
        document.documentElement.style.overflow = 'hidden';
      }

      const handleNativeScroll = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        updateOceanTelemetry(window.scrollY, Math.max(docHeight, 1));
      };
      window.addEventListener('scroll', handleNativeScroll, { passive: true });

      const ctx = gsap.context(() => {
        registerDepthGaugeTriggers(container, setActiveSectionId);
        if (prefersReducedMotion) return;
        registerSectionAnimations(container);
      }, container);

      const initTimer = window.setTimeout(() => {
        locoScroll.resize();
        ScrollTrigger.refresh();
        const docLimit = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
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
