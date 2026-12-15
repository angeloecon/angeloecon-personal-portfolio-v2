import type { CSSProperties } from 'react';

const INITIAL_FISH_STYLE = {
  transform: 'translate3d(1180px, 798px, 0)',
  '--fish-primary': '#f48c5b',
  '--fish-secondary': '#f7c27c',
  '--fish-tail-end': '#d9643a',
  '--fish-fin': '#ffd8a8',
  '--fish-stripe': '#fff7ed',
  '--fish-stripe-opacity': '0.55',
} as CSSProperties;

const INITIAL_TAIL_STYLE = {
  '--tail-duration': '0.95s',
} as CSSProperties;

export function OceanFishCompanion() {
  return (
    <div
      data-testid="ocean-fish-companion"
      data-facing="1"
      data-depth="0"
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-30 will-change-transform"
      style={INITIAL_FISH_STYLE}
    >
      <div
        data-fish-facing
        className="transition-transform duration-200 ease-out will-change-transform"
        style={{ transform: 'scaleX(1)' }}
      >
        <div
          data-fish-tilt
          className="will-change-transform"
          style={{
            transform: 'rotate(0deg)',
            filter: 'drop-shadow(0 6px 10px rgba(8, 45, 72, 0.22))',
          }}
        >
          <svg
            width="74"
            height="52"
            viewBox="0 0 86 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="fishBodyGrad"
                x1="20"
                y1="14"
                x2="74"
                y2="42"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="var(--fish-secondary, #f7c27c)" />
                <stop offset="55%" stopColor="var(--fish-primary, #f48c5b)" />
                <stop offset="100%" stopColor="var(--fish-tail-end, #d9643a)" />
              </linearGradient>
            </defs>

            <g data-fish-tail className="fish-tail" style={INITIAL_TAIL_STYLE}>
              <path
                d="M25 28 C16 20, 8 11, 4 14 C8 22, 9 26, 9 28 C9 30, 8 34, 4 42 C8 45, 16 36, 25 28 Z"
                fill="var(--fish-fin, #ffd8a8)"
                fillOpacity="0.88"
              />
            </g>

            <path
              d="M36 16 C43 6, 56 6, 62 15 C54 16, 44 17, 36 16 Z"
              fill="var(--fish-fin, #ffd8a8)"
              fillOpacity="0.78"
            />

            <path
              d="M42 40 C48 47, 56 46, 59 39 C52 40, 47 40, 42 40 Z"
              fill="var(--fish-fin, #ffd8a8)"
              fillOpacity="0.72"
            />

            <path
              d="M22 28 C28 16, 46 11, 64 16 C73 19, 80 24, 82 28 C80 32, 73 37, 64 40 C46 45, 28 40, 22 28 Z"
              fill="url(#fishBodyGrad)"
            />

            <path
              d="M32 28 C44 24, 58 24, 71 27"
              stroke="var(--fish-stripe, #fff7ed)"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ strokeOpacity: 'var(--fish-stripe-opacity, 0.55)' }}
            />

            <path
              d="M49 30 C44 34, 40 37, 45 38 C51 38, 55 34, 55 30 Z"
              fill="var(--fish-fin, #ffd8a8)"
              fillOpacity="0.82"
            />

            <circle cx="69" cy="24.5" r="3.2" fill="#071a2f" />
            <circle cx="70" cy="23.5" r="1.15" fill="#ffffff" />

            <circle cx="14" cy="18" r="1.6" fill="#d9f9ff" fillOpacity="0.55" />
            <circle cx="7" cy="24" r="1.1" fill="#d9f9ff" fillOpacity="0.4" />
          </svg>
        </div>
      </div>
    </div>
  );
}
