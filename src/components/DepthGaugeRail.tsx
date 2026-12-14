'use client';

import { useState } from 'react';
import { DEPTH_GAUGE_STOPS, DEPTH_RAIL_CONFIG } from '@/constants/navigation';
import type { DepthGaugeRailProps } from '@/types/GlobalTypes';
import { computeMinorTickPercents, formatDepthMeters } from '@/utils/oceanDepth';

const MINOR_TICK_PERCENTS = computeMinorTickPercents(
  DEPTH_GAUGE_STOPS.length,
  DEPTH_RAIL_CONFIG.minorTicksPerSegment,
);
const TOTAL_SEGMENTS = DEPTH_GAUGE_STOPS.length - 1;

export function DepthGaugeRail({
  isSunlitSurface,
  depthMeters,
  activeSectionId,
  onNavigateClick,
}: DepthGaugeRailProps) {
  const [isRailHovered, setIsRailHovered] = useState(false);

  return (
    <nav
      aria-label="Ocean depth navigation"
      data-testid="depth-gauge-rail"
      data-active-section={activeSectionId}
      data-rail-tone={isSunlitSurface ? 'light-surface' : 'deep-ocean'}
      onMouseEnter={() => setIsRailHovered(true)}
      onMouseLeave={() => setIsRailHovered(false)}
      className="fixed left-4 top-1/2 z-[5000] hidden -translate-y-1/2 select-none flex-col items-start min-[1360px]:flex min-[1440px]:left-6"
    >
      <div
        data-testid="depth-gauge-readout"
        className={`mb-3.5 font-mono text-[11px] font-semibold tracking-wider tabular-nums transition-colors duration-500 ${
          isSunlitSurface
            ? 'text-[#083a52] [text-shadow:0_1px_8px_rgba(220,243,251,0.85)]'
            : 'text-[#67e8f9] [text-shadow:0_0_12px_rgba(56,232,245,0.45)]'
        }`}
      >
        {formatDepthMeters(depthMeters)}
      </div>

      <div
        data-testid="depth-gauge-track"
        style={{ height: `${DEPTH_RAIL_CONFIG.heightPx}px` }}
        className="relative flex items-start"
      >
        <div
          aria-hidden="true"
          className={`absolute top-0 bottom-0 left-[5px] w-[1.5px] rounded-full transition-colors duration-500 ${
            isSunlitSurface ? 'bg-[#0a415c]/25' : 'bg-cyan-200/22'
          }`}
        />

        <div
          aria-hidden="true"
          data-testid="depth-gauge-fill"
          className={`absolute top-0 bottom-0 left-[5px] w-[1.5px] origin-top scale-y-0 rounded-full will-change-transform transition-colors duration-500 ${
            isSunlitSurface
              ? 'bg-[#0b728c]'
              : 'bg-[#38e8f5] shadow-[0_0_10px_rgba(56,232,245,0.7)]'
          }`}
        />

        {MINOR_TICK_PERCENTS.map((pct, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{ top: `${pct}%` }}
            className={`pointer-events-none absolute left-[6.5px] h-[1px] w-[5px] -translate-y-1/2 transition-colors duration-500 ${
              isSunlitSurface ? 'bg-[#0a415c]/25' : 'bg-cyan-100/22'
            }`}
          />
        ))}

        <span
          aria-hidden="true"
          data-testid="depth-gauge-marker"
          className={`pointer-events-none absolute -top-[5px] left-[1px] z-20 h-[10px] w-[10px] rounded-full will-change-transform transition-colors duration-500 ${
            isSunlitSurface
              ? 'bg-[#0891b2] ring-2 ring-[#e0f6fe] shadow-[0_0_10px_rgba(8,145,178,0.65)]'
              : 'bg-[#38e8f5] ring-2 ring-[#04182b]/70 shadow-[0_0_14px_rgba(56,232,245,0.95)]'
          }`}
        />

        {DEPTH_GAUGE_STOPS.map((stop, index) => {
          const topPercent = (index / TOTAL_SEGMENTS) * 100;
          const isActive = activeSectionId === stop.id;

          return (
            <button
              key={stop.id}
              type="button"
              data-testid={`depth-stop-${stop.id}`}
              aria-label={`${stop.depthLabel} ${stop.label}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={(e) => onNavigateClick(e, stop.href)}
              style={{ top: `${topPercent}%` }}
              className="group absolute left-0 -translate-y-1/2 flex min-h-[32px] items-center pl-[5px] pr-2 text-left cursor-pointer focus-visible:outline-none"
            >
              <span
                aria-hidden="true"
                className={`block h-[1.5px] rounded-full transition-all duration-300 ${
                  isActive
                    ? isSunlitSurface
                      ? 'w-[18px] bg-[#086985] shadow-[0_0_8px_rgba(8,105,133,0.45)]'
                      : 'w-[18px] bg-[#38e8f5] shadow-[0_0_10px_rgba(56,232,245,0.95)]'
                    : isSunlitSurface
                      ? 'w-[11px] bg-[#0a415c]/45 group-hover:w-[16px] group-hover:bg-[#086985]'
                      : 'w-[11px] bg-cyan-100/42 group-hover:w-[16px] group-hover:bg-[#7ef2fc]'
                }`}
              />

              <span
                className={`ml-2 font-mono text-[10px] tracking-tight tabular-nums transition-all duration-300 ${
                  isActive
                    ? isSunlitSurface
                      ? 'font-semibold text-[#072b42]'
                      : 'font-semibold text-[#7ef2fc] [text-shadow:0_0_10px_rgba(56,232,245,0.6)]'
                    : isSunlitSurface
                      ? `${isRailHovered ? 'text-[#0a3c54]/85' : 'text-[#0a3c54]/50'} group-hover:text-[#07233b]`
                      : `${isRailHovered ? 'text-cyan-100/80' : 'text-cyan-100/42'} group-hover:text-white`
                }`}
              >
                {stop.shortDepthLabel}
              </span>

              <span
                role="tooltip"
                data-testid={`depth-tooltip-${stop.id}`}
                className={`pointer-events-none absolute left-[calc(100%+6px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
                  isSunlitSurface
                    ? 'border-[#0a3d56]/15 bg-[#f2fbff]/92 text-[#07233b] shadow-[0_6px_18px_rgba(7,35,59,0.14)]'
                    : 'border-cyan-200/25 bg-[#04172b]/88 text-[#eef9ff] shadow-[0_8px_24px_rgba(2,10,24,0.52)]'
                }`}
              >
                <span
                  className={`font-mono tabular-nums ${
                    isSunlitSurface ? 'text-[#0b6882]' : 'text-[#38e8f5]'
                  }`}
                >
                  {stop.depthLabel}
                </span>
                <span className="mx-1.5 opacity-45" aria-hidden="true">
                  ·
                </span>
                <span>{stop.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
