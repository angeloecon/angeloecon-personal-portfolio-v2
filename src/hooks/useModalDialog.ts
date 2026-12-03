'use client';

import { useEffect, type RefObject } from 'react';

interface UseModalDialogOptions {
  isOpen: boolean;
  onClose: () => void;
  onModalOpenChange?: (isOpen: boolean) => void;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  lastFocusedRef: RefObject<HTMLButtonElement | null>;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
}

export function useModalDialog({
  isOpen,
  onClose,
  onModalOpenChange,
  closeButtonRef,
  lastFocusedRef,
  onArrowLeft,
  onArrowRight,
}: UseModalDialogOptions): void {
  useEffect(() => {
    if (!isOpen) {
      onModalOpenChange?.(false);
      return;
    }

    onModalOpenChange?.(true);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && onArrowLeft) {
        event.preventDefault();
        onArrowLeft();
      } else if (event.key === 'ArrowRight' && onArrowRight) {
        event.preventDefault();
        onArrowRight();
      }
    };

    const previousFocusEl = lastFocusedRef.current;

    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      onModalOpenChange?.(false);
      previousFocusEl?.focus();
    };
  }, [
    isOpen,
    onClose,
    onModalOpenChange,
    closeButtonRef,
    lastFocusedRef,
    onArrowLeft,
    onArrowRight,
  ]);
}
