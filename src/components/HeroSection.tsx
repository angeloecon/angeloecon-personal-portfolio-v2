'use client';

import { ArrowDown, ArrowDownRight, Compass } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '@/data/portfolioData';
import type { HeroSectionProps } from '@/types/GlobalTypes';
import { HeroHorizonCanvas } from './HeroHorizonCanvas';

export function HeroSection({ theme, onNavigate }: HeroSectionProps) {
  const isDark = theme === 'dark';

  return (
    <section
      id="hero"
      className="relative z-20 flex min-h-screen flex-col justify-between overflow-hidden pt-36 pb-28 sm:pt-32 sm:pb-32 lg:pt-32 lg:pb-36"
    >
      <HeroHorizonCanvas theme={theme} />

      <div className="relative z-10 mx-auto my-auto w-full max-w-[1240px] px-6 py-8 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p
              className={`hero-animate text-sm font-medium transition-colors duration-500 ${
                isDark ? 'text-[#89d6f0]' : 'text-[#0e5a75]'
              }`}
            >
              <span>{isDark ? 'Night Surface' : 'Daylight Surface'}</span>
              <span
                className={`mx-2 ${isDark ? 'text-cyan-200/35' : 'text-[#0e5a75]/45'}`}
                aria-hidden="true"
              >
                /
              </span>
              <span>{PORTFOLIO_PROFILE.location}</span>
            </p>

            <h1
              className={`hero-animate mt-4 font-display text-[clamp(2.75rem,5.4vw,4.65rem)] font-bold leading-[1.03] tracking-tight transition-colors duration-500 ${
                isDark ? 'text-[#f3fbff]' : 'text-[#07233b]'
              }`}
            >
              {PORTFOLIO_PROFILE.name}
            </h1>

            <p
              className={`hero-animate mt-4 font-display text-xl font-medium transition-colors duration-500 sm:text-2xl ${
                isDark ? 'text-[#9ee4f7]' : 'text-[#0d4d6b]'
              }`}
            >
              {PORTFOLIO_PROFILE.role}
            </p>

            <p
              className={`hero-animate mt-6 max-w-xl text-base leading-relaxed transition-colors duration-500 sm:text-[17px] ${
                isDark ? 'text-[#bdd9ec]' : 'text-[#143d58]'
              }`}
            >
              {PORTFOLIO_PROFILE.heroIntro}
            </p>

            <div className="hero-animate mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('#tech-stack')}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold shadow-sm transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                  isDark
                    ? 'bg-[#38e8f5] text-[#031322] hover:bg-[#6ff0fa]'
                    : 'bg-[#082847] text-[#f3fcff] hover:bg-[#0d3d66]'
                }`}
              >
                <span>Dive Below Surface</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('#gallery')}
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                  isDark
                    ? 'border-cyan-200/25 bg-[#0a233d]/65 text-[#eaf7ff] hover:bg-[#103254]/80'
                    : 'border-[#0a3554]/25 bg-white/65 text-[#082847] hover:bg-white/90'
                }`}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Selected Works</span>
              </button>
            </div>
          </div>

          <div aria-hidden="true" className="hidden lg:col-span-6 lg:block" />
        </div>
      </div>

      <div className="hero-animate relative z-10 flex justify-center pb-2">
        <button
          type="button"
          onClick={() => onNavigate('#tech-stack')}
          data-testid="hero-scroll-indicator"
          className={`group inline-flex flex-col items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold tracking-wider transition-colors duration-300 cursor-pointer ${
            isDark
              ? 'text-[#bcecf9] hover:text-white'
              : 'text-[#09314d] hover:text-[#041b2d]'
          }`}
        >
          <span>Scroll Down</span>
          <span
            aria-hidden="true"
            className={`scroll-down-bob flex h-8 w-5 items-center justify-center rounded-full border ${
              isDark ? 'border-cyan-200/45' : 'border-[#09314d]/40'
            }`}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      <div
        aria-hidden="true"
        data-testid="hero-wave-divider"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 block h-24 overflow-hidden leading-none sm:h-32"
      >
        <svg
          viewBox="0 0 1600 132"
          fill="none"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hero-wave-back absolute -bottom-[8px] -left-[6%] block h-[calc(100%+8px)] w-[112%]"
        >
          <path
            d="M0 58 C200 18, 380 96, 600 50 C820 4, 1020 88, 1260 44 C1400 18, 1510 56, 1600 46 L1600 132 L0 132 Z"
            fill={isDark ? 'rgba(18, 72, 108, 0.5)' : 'rgba(34, 166, 194, 0.36)'}
          />
        </svg>

        <svg
          viewBox="0 0 1600 132"
          fill="none"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hero-wave-mid absolute -bottom-[8px] -left-[6%] block h-[calc(88%+8px)] w-[112%]"
        >
          <path
            d="M0 48 C240 96, 460 12, 720 56 C960 98, 1200 18, 1420 56 C1500 70, 1560 58, 1600 48 L1600 132 L0 132 Z"
            fill={isDark ? 'rgba(15, 92, 126, 0.68)' : 'rgba(18, 134, 163, 0.58)'}
          />
        </svg>

        <svg
          viewBox="0 0 1600 132"
          fill="none"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hero-wave-front absolute -bottom-[8px] -left-[6%] block h-[calc(74%+8px)] w-[112%]"
        >
          <path
            d="M0 62 C220 22, 420 98, 680 54 C940 10, 1180 92, 1440 48 C1510 36, 1560 46, 1600 54 L1600 132 L0 132 Z"
            fill="#0e6c87"
          />
        </svg>
      </div>
    </section>
  );
}
