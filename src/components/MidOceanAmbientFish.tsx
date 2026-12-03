import type { CSSProperties } from 'react';
import { AMBIENT_FISH_LANES } from '@/constants/oceanVisuals';
import { computeAmbientFishLaneSpec } from '@/utils/oceanEffects';

function FishSilhouetteSvg({ tint }: { tint: string }) {
  return (
    <svg
      width="74"
      height="32"
      viewBox="0 0 74 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="block overflow-visible"
    >
      <path d="M17 16 L2 7 C5 13, 5 19, 2 25 Z" fill={tint} fillOpacity="0.78" />
      <path d="M15 16 C23 7, 46 6, 68 16 C46 26, 23 25, 15 16 Z" fill={tint} />
      <path d="M34 9 C40 3, 47 4, 49 10 Z" fill={tint} fillOpacity="0.72" />
      <path d="M36 23 C41 28, 46 27, 48 22 Z" fill={tint} fillOpacity="0.6" />
    </svg>
  );
}

export function MidOceanAmbientFish() {
  return (
    <div
      aria-hidden="true"
      data-testid="mid-ocean-ambient-fish"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {AMBIENT_FISH_LANES.map((lane) => {
        const spec = computeAmbientFishLaneSpec(lane.depthIndex);
        return (
          <div
            key={lane.id}
            data-testid="ambient-fish-lane"
            data-zone={lane.zone}
            data-boost={spec.scrollBoostPx}
            className="ambient-fish-lane absolute inset-x-0"
            style={{ top: lane.topPercent }}
          >
            <div
              className="ambient-fish-swim relative h-20 w-44"
              style={
                {
                  '--swim-duration': `${spec.durationSec}s`,
                  '--swim-delay': `${lane.delaySec}s`,
                } as CSSProperties
              }
            >
              {lane.members.map((member) => (
                <div
                  key={member.id}
                  className="ambient-fish-bob absolute"
                  style={{
                    left: `${member.offsetX}px`,
                    top: `${member.offsetY}px`,
                    opacity: member.opacity,
                    transform: `scale(${member.scale})`,
                  }}
                >
                  <FishSilhouetteSvg tint={lane.tint} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
