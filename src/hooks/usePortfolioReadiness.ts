'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { THEME_ICON_SRCS } from '@/constants/navigation';
import { CERTIFICATES, Gallery_Groups_alt } from '@/data/portfolioData';

const WEIGHTS = {
  fonts: 15,
  heroScene: 35,
  images: 30,
  scrollEngine: 20,
} as const;

const FAILSAFE_TIMEOUT_MS = 4500;

function collectCriticalImageUrls(): string[] {
  const urls = new Set<string>([THEME_ICON_SRCS.sun, THEME_ICON_SRCS.moon]);

  CERTIFICATES.forEach((cert) => {
    if (cert.imageUrl) {
      urls.add(cert.imageUrl);
    }
  });

  Gallery_Groups_alt.forEach((album) => {
    if (album.thumbnailUrl) {
      urls.add(album.thumbnailUrl);
    }
  });

  return Array.from(urls);
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = src;

    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    }
  });
}

export function usePortfolioReadiness() {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const stateRef = useRef({
    fonts: 0,
    heroScene: 0,
    images: 0,
    scrollEngine: 0,
    timedOut: false,
  });

  const recompute = useCallback(() => {
    const s = stateRef.current;
    if (s.timedOut) {
      setProgress(100);
      setIsReady(true);
      return;
    }

    const total = Math.round(
      s.fonts * WEIGHTS.fonts +
        s.heroScene * WEIGHTS.heroScene +
        s.images * WEIGHTS.images +
        s.scrollEngine * WEIGHTS.scrollEngine,
    );

    const clamped = Math.min(100, Math.max(0, total));
    const allComplete =
      s.fonts >= 1 && s.heroScene >= 1 && s.images >= 1 && s.scrollEngine >= 1;

    setProgress(allComplete ? 100 : clamped);
    if (allComplete) {
      setIsReady(true);
    }
  }, []);

  const markHeroSceneReady = useCallback(() => {
    if (stateRef.current.heroScene >= 1) return;
    stateRef.current.heroScene = 1;
    recompute();
  }, [recompute]);

  const markScrollReady = useCallback(() => {
    if (stateRef.current.scrollEngine >= 1) return;
    stateRef.current.scrollEngine = 1;
    recompute();
  }, [recompute]);

  useEffect(() => {
    let disposed = false;

    const failsafeTimer = window.setTimeout(() => {
      if (disposed) return;
      stateRef.current.timedOut = true;
      recompute();
    }, FAILSAFE_TIMEOUT_MS);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(
        () => {
          if (disposed) return;
          stateRef.current.fonts = 1;
          recompute();
        },
        () => {
          if (disposed) return;
          stateRef.current.fonts = 1;
          recompute();
        },
      );
    } else {
      void Promise.resolve().then(() => {
        if (disposed) return;
        stateRef.current.fonts = 1;
        recompute();
      });
    }

    const imageUrls = collectCriticalImageUrls();
    if (imageUrls.length === 0) {
      void Promise.resolve().then(() => {
        if (disposed) return;
        stateRef.current.images = 1;
        recompute();
      });
    } else {
      let loadedCount = 0;
      imageUrls.forEach((src) => {
        void preloadImage(src).then(() => {
          if (disposed) return;
          loadedCount += 1;
          stateRef.current.images = loadedCount / imageUrls.length;
          recompute();
        });
      });
    }

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
    };
  }, [recompute]);

  return {
    progress,
    isReady,
    markHeroSceneReady,
    markScrollReady,
  };
}
