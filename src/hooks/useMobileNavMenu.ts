'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useMobileNavMenu(onMobileMenuOpenChange: (isOpen: boolean) => void) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const hasOpenedRef = useRef(false);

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
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileOpen]);

  const toggleMobileOpen = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  const closeMobileOpen = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return {
    mobileOpen,
    toggleMobileOpen,
    closeMobileOpen,
  };
}
