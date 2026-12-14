'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MOBILE_NAV_TRANSITION,
  NAV_RAIL_BREAKPOINT_PX,
} from '@/constants/navigation';

export function useMobileNavMenu(onMobileMenuOpenChange: (isOpen: boolean) => void) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const hasOpenedRef = useRef(false);
  const openRaf1Ref = useRef<number | null>(null);
  const openRaf2Ref = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const navTimerRef = useRef<number | null>(null);

  const cancelPendingAnimations = useCallback(() => {
    if (openRaf1Ref.current !== null) {
      window.cancelAnimationFrame(openRaf1Ref.current);
      openRaf1Ref.current = null;
    }
    if (openRaf2Ref.current !== null) {
      window.cancelAnimationFrame(openRaf2Ref.current);
      openRaf2Ref.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearNavTimer = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
  }, []);

  const openMobileOpen = useCallback(() => {
    cancelPendingAnimations();
    clearNavTimer();
    setMobileOpen(true);
    setIsRendered(true);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    openRaf1Ref.current = window.requestAnimationFrame(() => {
      openRaf1Ref.current = null;
      openRaf2Ref.current = window.requestAnimationFrame(() => {
        openRaf2Ref.current = null;
        setIsVisible(true);
      });
    });
  }, [cancelPendingAnimations, clearNavTimer]);

  const closeMobileOpen = useCallback(() => {
    cancelPendingAnimations();
    setMobileOpen(false);
    setIsVisible(false);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsRendered(false);
      return;
    }

    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsRendered(false);
    }, MOBILE_NAV_TRANSITION.closeDurationMs);
  }, [cancelPendingAnimations]);

  const toggleMobileOpen = useCallback(() => {
    if (mobileOpen) {
      closeMobileOpen();
    } else {
      openMobileOpen();
    }
  }, [mobileOpen, closeMobileOpen, openMobileOpen]);

  const closeAndNavigate = useCallback(
    (href: string, onNavigate: (targetSelector: string) => void) => {
      clearNavTimer();
      closeMobileOpen();

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const delayMs = prefersReducedMotion ? 0 : MOBILE_NAV_TRANSITION.navigateDelayMs;

      navTimerRef.current = window.setTimeout(() => {
        navTimerRef.current = null;
        onNavigate(href);
      }, delayMs);
    },
    [clearNavTimer, closeMobileOpen],
  );

  useEffect(() => {
    if (mobileOpen) {
      hasOpenedRef.current = true;
      onMobileMenuOpenChange(true);
    } else if (hasOpenedRef.current) {
      onMobileMenuOpenChange(false);
    }

    return () => {
      if (mobileOpen) {
        onMobileMenuOpenChange(false);
      }
    };
  }, [mobileOpen, onMobileMenuOpenChange]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileOpen();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= NAV_RAIL_BREAKPOINT_PX) {
        closeMobileOpen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileOpen, closeMobileOpen]);

  useEffect(
    () => () => {
      cancelPendingAnimations();
      clearNavTimer();
    },
    [cancelPendingAnimations, clearNavTimer],
  );

  return {
    mobileOpen,
    isRendered,
    isVisible,
    toggleMobileOpen,
    closeMobileOpen,
    closeAndNavigate,
  };
}
