'use client';

import { THEME_ICON_SRCS } from '@/constants/navigation';
import type { ThemePillToggleProps } from '@/types/GlobalTypes';

export function ThemePillToggle({ theme, onToggle }: ThemePillToggleProps) {
  const isLightMode = theme === 'light';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLightMode}
      aria-label="Toggle Light and Dark Mode"
      title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      data-testid="theme-pill-toggle"
      data-theme-state={theme}
      onClick={onToggle}
      className={`theme-pill-track relative inline-flex h-[38px] w-[68px] shrink-0 cursor-pointer items-center rounded-full border-2 border-[#6B7280] p-[3px] select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#38e8f5] ${
        isLightMode ? 'theme-pill-track-light' : 'theme-pill-track-dark'
      }`}
    >
      <span
        aria-hidden="true"
        data-testid="theme-pill-thumb"
        className={`theme-pill-thumb relative block h-[28px] w-[28px] rounded-full ${
          isLightMode ? 'theme-pill-thumb-light' : 'theme-pill-thumb-dark'
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={THEME_ICON_SRCS.moon}
          alt=""
          width={28}
          height={28}
          draggable={false}
          className={`theme-pill-icon theme-pill-moon pointer-events-none absolute inset-0 h-full w-full object-contain ${
            isLightMode ? 'theme-pill-moon-hidden' : 'theme-pill-moon-active'
          }`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={THEME_ICON_SRCS.sun}
          alt=""
          width={28}
          height={28}
          draggable={false}
          className={`theme-pill-icon theme-pill-sun pointer-events-none absolute inset-0 h-full w-full object-contain ${
            isLightMode ? 'theme-pill-sun-active' : 'theme-pill-sun-hidden'
          }`}
        />
      </span>
    </button>
  );
}
