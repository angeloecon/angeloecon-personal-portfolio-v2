'use client';

import type { MouseEvent } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '@/data/portfolioData';
import { useMobileNavMenu } from '@/hooks/useMobileNavMenu';
import type { NavbarProps } from '@/types/GlobalTypes';
import { DepthGaugeRail } from './DepthGaugeRail';
import { MobileNavOverlay } from './MobileNavOverlay';
import { ThemePillToggle } from './ThemePillToggle';

export function Navbar({
  isLightSurface,
  theme,
  depthMeters,
  activeSectionId,
  onToggleTheme,
  onNavigate,
  onMobileMenuOpenChange,
}: NavbarProps) {
  const { mobileOpen, toggleMobileOpen, closeMobileOpen } =
    useMobileNavMenu(onMobileMenuOpenChange);

  const isSunlitSurface = isLightSurface && theme === 'light';

  const handleNavigateClick = (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    href: string,
  ) => {
    event.preventDefault();
    if (mobileOpen) {
      closeMobileOpen();
      window.requestAnimationFrame(() => {
        onNavigate(href);
      });
      return;
    }
    onNavigate(href);
  };

  return (
    <>
      <header
        data-testid="floating-top-corners"
        className="pointer-events-none fixed top-0 left-0 right-0 z-[5000] flex items-center justify-between px-5 py-5 sm:px-7 sm:py-5"
      >
        <a
          href="#hero"
          aria-label={`${PORTFOLIO_PROFILE.name} — Back to 0m Surface`}
          onClick={(e) => handleNavigateClick(e, '#hero')}
          className={`pointer-events-auto inline-flex items-center font-display text-base font-bold tracking-tight whitespace-nowrap transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 sm:text-lg ${
            isSunlitSurface
              ? 'text-[#07233b] [text-shadow:0_1px_12px_rgba(220,243,251,0.85)] hover:text-[#0b4768]'
              : 'text-[#f3fbff] [text-shadow:0_2px_14px_rgba(2,10,24,0.72)] hover:text-[#7ef2fc]'
          }`}
        >
          <span>{PORTFOLIO_PROFILE.name}</span>
        </a>

        <div className="pointer-events-auto flex items-center gap-2.5 shrink-0">
          <ThemePillToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            data-testid="mobile-menu-trigger"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-ocean-nav-overlay"
            onClick={toggleMobileOpen}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
              isSunlitSurface
                ? 'border-[#0a3554]/20 bg-[#f0faff]/72 text-[#07233b] shadow-[0_4px_16px_rgba(7,35,59,0.12)] hover:bg-[#f0faff]/92'
                : 'border-cyan-200/25 bg-[#061930]/68 text-[#eaf7ff] shadow-[0_4px_18px_rgba(2,10,24,0.4)] hover:bg-[#0a2542]/85'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <DepthGaugeRail
        isSunlitSurface={isSunlitSurface}
        depthMeters={depthMeters}
        activeSectionId={activeSectionId}
        onNavigateClick={handleNavigateClick}
      />

      {mobileOpen && (
        <MobileNavOverlay
          theme={theme}
          depthMeters={depthMeters}
          activeSectionId={activeSectionId}
          onToggleTheme={onToggleTheme}
          onClose={closeMobileOpen}
          onNavigateClick={handleNavigateClick}
        />
      )}
    </>
  );
}
