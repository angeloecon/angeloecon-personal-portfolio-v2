'use client';

import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

interface NavbarProps {
  isLightSurface: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (targetSelector: string) => void;
}

const NAV_LINKS = [
  { label: 'Tech Stack', href: '#tech-stack' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Journey', href: '#journey' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ isLightSurface, theme, onToggleTheme, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Light navbar applies only when at the daytime sunlit Surface
  const useLightBar = isLightSurface && theme === 'light';

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    href: string,
  ) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
        useLightBar
          ? 'bg-[#dcf3fb]/92 text-[#0a2540] border-b border-[#0a2540]/10'
          : 'bg-[#041124]/90 text-[#eaf6ff] border-b border-cyan-200/12'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-6">
        {/* Single-line Brand Wordmark */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, '#hero')}
          className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
        >
          {PORTFOLIO_PROFILE.name}
        </a>

        {/* 5 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:transition-all after:duration-200 hover:after:w-full ${
                useLightBar
                  ? 'text-[#153e5c] hover:text-[#082038] after:bg-[#0d6f8a]'
                  : 'text-[#c2e4f4] hover:text-white after:bg-[#38e8f5]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Light/Dark Mode Toggle (Sun & Moon) + Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark night mode' : 'Switch to light day mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-200 cursor-pointer ${
              useLightBar
                ? 'border-[#0a2540]/15 bg-white/60 text-[#0a2d4d] hover:bg-white/90'
                : 'border-cyan-200/20 bg-white/8 text-[#9ceef9] hover:bg-white/15 hover:text-white'
            }`}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => handleLinkClick(e, '#contact')}
            className={`hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              useLightBar
                ? 'bg-[#0a2d4d] text-[#f2fbff] hover:bg-[#0e426c]'
                : 'bg-[#38e8f5] text-[#031322] hover:bg-[#6bf0fa]'
            }`}
          >
            Get in Touch
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg md:hidden transition-colors cursor-pointer ${
              useLightBar
                ? 'text-[#0a2540] hover:bg-[#0a2540]/10'
                : 'text-[#e5f5ff] hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`md:hidden border-t px-6 py-4 ${
            useLightBar
              ? 'bg-[#e2f5fc] border-[#0a2540]/10 text-[#0a2540]'
              : 'bg-[#041124] border-cyan-200/12 text-[#eaf6ff]'
          }`}
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="flex min-h-[44px] items-center rounded-md px-2 text-base font-medium transition-opacity hover:opacity-80"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className={`mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                useLightBar
                  ? 'bg-[#0a2d4d] text-[#f2fbff]'
                  : 'bg-[#38e8f5] text-[#031322]'
              }`}
            >
              Get in Touch
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
