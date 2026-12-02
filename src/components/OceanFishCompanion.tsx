import type { CSSProperties } from 'react';
import type { FishPose } from '../utils/oceanMath';

interface OceanFishCompanionProps {
  pose: FishPose;
  depthMeters: number;
}

/**
 * Persistent swimming SVG ocean fish companion.
 * Glides along a curved path as the user scrolls, tilting and flipping with velocity,
 * and shifting softly from sunlit reef coral to deep-sea bioluminescent cyan in the abyss.
 */
export function OceanFishCompanion({ pose, depthMeters }: OceanFishCompanionProps) {
  const glowOpacity = pose.bioluminescence;
  const tailStyle = {
    '--tail-duration': `${pose.tailDurationSec}s`,
  } as CSSProperties;

  // Color shift: warm sunlit coral at surface -> luminous pelagic cyan in abyss
  const bodyPrimary = glowOpacity > 0.45 ? '#38e8f5' : '#f48c5b';
  const bodySecondary = glowOpacity > 0.45 ? '#0ea5e9' : '#f7c27c';
  const finColor = glowOpacity > 0.45 ? '#7ef9ff' : '#ffd8a8';

  return (
    <div
      data-testid="ocean-fish-companion"
      data-facing={pose.facing}
      data-depth={depthMeters}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-30 will-change-transform transition-transform duration-300 ease-out"
      style={{
        transform: `translate3d(${pose.x}px, ${pose.y}px, 0)`,
      }}
    >
      <div
        className="transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `scaleX(${pose.facing}) rotate(${pose.tiltDeg}deg)`,
          filter:
            glowOpacity > 0.2
              ? `drop-shadow(0 0 ${Math.round(6 + glowOpacity * 12)}px rgba(56, 232, 245, ${(
                  0.25 +
                  glowOpacity * 0.45
                ).toFixed(2)}))`
              : 'drop-shadow(0 6px 10px rgba(8, 45, 72, 0.22))',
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
            <linearGradient id="fishBodyGrad" x1="20" y1="14" x2="74" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={bodySecondary} />
              <stop offset="55%" stopColor={bodyPrimary} />
              <stop offset="100%" stopColor={glowOpacity > 0.45 ? '#0369a1' : '#d9643a'} />
            </linearGradient>
          </defs>

          {/* Animated Tail Fin */}
          <g className="fish-tail" style={tailStyle}>
            <path
              d="M25 28 C16 20, 8 11, 4 14 C8 22, 9 26, 9 28 C9 30, 8 34, 4 42 C8 45, 16 36, 25 28 Z"
              fill={finColor}
              fillOpacity="0.88"
            />
          </g>

          {/* Dorsal Fin */}
          <path
            d="M36 16 C43 6, 56 6, 62 15 C54 16, 44 17, 36 16 Z"
            fill={finColor}
            fillOpacity="0.78"
          />

          {/* Ventral Fin */}
          <path
            d="M42 40 C48 47, 56 46, 59 39 C52 40, 47 40, 42 40 Z"
            fill={finColor}
            fillOpacity="0.72"
          />

          {/* Streamlined Fish Body */}
          <path
            d="M22 28 C28 16, 46 11, 64 16 C73 19, 80 24, 82 28 C80 32, 73 37, 64 40 C46 45, 28 40, 22 28 Z"
            fill="url(#fishBodyGrad)"
          />

          {/* Delicate Lateral Accent Stripe (glows in deep sea) */}
          <path
            d="M32 28 C44 24, 58 24, 71 27"
            stroke={glowOpacity > 0.35 ? '#d8feff' : '#fff7ed'}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity={0.55 + glowOpacity * 0.4}
          />

          {/* Pectoral Fin */}
          <path
            d="M49 30 C44 34, 40 37, 45 38 C51 38, 55 34, 55 30 Z"
            fill={finColor}
            fillOpacity="0.82"
          />

          {/* Eye */}
          <circle cx="69" cy="24.5" r="3.2" fill="#071a2f" />
          <circle cx="70" cy="23.5" r="1.15" fill="#ffffff" />

          {/* Tiny trailing bubbles */}
          <circle cx="14" cy="18" r="1.6" fill="#d9f9ff" fillOpacity="0.55" />
          <circle cx="7" cy="24" r="1.1" fill="#d9f9ff" fillOpacity="0.4" />
        </svg>
      </div>
    </div>
  );
}
