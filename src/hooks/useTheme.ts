'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from '@/constants/navigation';
import type { ThemeMode } from '@/types/GlobalTypes';

let inMemoryTheme: ThemeMode | null = null;

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

function getClientTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Storage may be unavailable in restricted contexts
  }
  return inMemoryTheme ?? 'light';
}

function getServerTheme(): ThemeMode {
  return 'light';
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme: ThemeMode = getClientTheme() === 'light' ? 'dark' : 'light';
    inMemoryTheme = nextTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Storage may be unavailable in restricted contexts
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  return { theme, toggleTheme };
}
