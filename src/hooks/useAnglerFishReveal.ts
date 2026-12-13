'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ANGLER_TOUCH_REVEAL_MS } from '@/constants/oceanVisuals';
import { computeAnglerFishRevealState } from '@/utils/oceanEffects';

export function useAnglerFishReveal() {
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [isTouchRevealed, setIsTouchRevealed] = useState(false);
  const touchTimerRef = useRef<number | null>(null);

  const clearTouchTimer = useCallback(() => {
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTouchTimer, [clearTouchTimer]);

  const triggerTouchReveal = useCallback(() => {
    clearTouchTimer();
    setIsTouchRevealed(true);
    touchTimerRef.current = window.setTimeout(() => {
      setIsTouchRevealed(false);
      touchTimerRef.current = null;
    }, ANGLER_TOUCH_REVEAL_MS);
  }, [clearTouchTimer]);

  const handlePointerEnter = useCallback((event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'touch') {
      setIsHoveredOrFocused(true);
    }
  }, []);

  const handlePointerLeave = useCallback((event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'touch') {
      setIsHoveredOrFocused(false);
    }
  }, []);

  const handleFocus = useCallback(() => {
    setIsHoveredOrFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsHoveredOrFocused(false);
  }, []);

  const reveal = computeAnglerFishRevealState(isHoveredOrFocused, isTouchRevealed);

  return {
    reveal,
    handlePointerEnter,
    handlePointerLeave,
    handleFocus,
    handleBlur,
    triggerTouchReveal,
  };
}
