'use client';

import { X } from 'lucide-react';
import { DEPTH_GAUGE_STOPS } from '@/constants/navigation';
import { PORTFOLIO_PROFILE } from '@/data/portfolioData';
import type { MobileNavOverlayProps } from '@/types/GlobalTypes';
import { ThemePillToggle } from './ThemePillToggle';

export function MobileNavOverlay({
  isVisible,
  theme,
  activeSectionId,
  onToggleTheme,
  onClose,
  onNavigateClick,
}: MobileNavOverlayProps) {
  return (
    <div
      id="mobile-ocean-nav-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Ocean depth navigation menu"
      data-testid="mobile-ocean-overlay"
      data-state={isVisible ? 'open' : 'closed'}
      data-lenis-prevent
      className={`mobile-nav-backdrop fixed inset-0 z-[5100] flex flex-col justify-between overflow-y-auto bg-[#031226]/86 px-6 py-6 text-[#edf8ff] backdrop-blur-[16px] min-[1360px]:hidden ${
        isVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div
        className={`mobile-nav-item flex items-center justify-between ${
          isVisible ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
        }`}
        style={{ transitionDelay: isVisible ? '40ms' : '0ms' }}
      >
        <div className="flex flex-col">
          <span className="font-brand text-base font-bold tracking-[0.04em] text-white">
            {PORTFOLIO_PROFILE.name}
          </span>
          <span
            data-testid="mobile-depth-readout"
            className="mt-0.5 font-mono text-xs text-[#67e8f9] tabular-nums"
          >
            Current Depth · 0m
          </span>
        </div>

        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cyan-200/25 bg-white/10 text-white transition-all duration-300 hover:rotate-90 hover:bg-white/20 active:scale-95 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Mobile ocean depth stops" className="my-auto py-4">
        <ul className="divide-y divide-cyan-200/12">
          {DEPTH_GAUGE_STOPS.map((stop, index) => {
            const isActive = activeSectionId === stop.id;
            const openDelayMs = 60 + index * 38;
            const closeDelayMs = (DEPTH_GAUGE_STOPS.length - 1 - index) * 18;

            return (
              <li
                key={stop.id}
                className={`mobile-nav-item ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
                style={{ transitionDelay: `${isVisible ? openDelayMs : closeDelayMs}ms` }}
              >
                <a
                  href={stop.href}
                  onClick={(e) => onNavigateClick(e, stop.href)}
                  aria-current={isActive ? 'location' : undefined}
                  className="flex min-h-[60px] items-center justify-between py-3 transition-colors duration-200 hover:text-[#67e8f9]"
                >
                  <span className="flex items-baseline gap-4">
                    <span
                      className={`w-16 font-mono text-sm tabular-nums ${
                        isActive ? 'font-semibold text-[#38e8f5]' : 'text-cyan-200/60'
                      }`}
                    >
                      {stop.depthLabel}
                    </span>
                    <span
                      className={`font-brand text-2xl font-semibold tracking-[0.03em] ${
                        isActive ? 'text-white' : 'text-[#d5ecf9]'
                      }`}
                    >
                      {stop.label}
                    </span>
                  </span>

                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full bg-[#38e8f5] shadow-[0_0_12px_rgba(56,232,245,0.95)]"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div
        className={`mobile-nav-item flex items-center justify-between border-t border-cyan-200/12 pt-4 text-xs text-cyan-100/60 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
        style={{ transitionDelay: isVisible ? '180ms' : '0ms' }}
      >
        <span>Select a depth to dive</span>
        <ThemePillToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </div>
  );
}
