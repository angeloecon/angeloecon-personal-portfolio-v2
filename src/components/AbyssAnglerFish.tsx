'use client';

import { useAnglerFishReveal } from '@/hooks/useAnglerFishReveal';

export function AbyssAnglerFish() {
  const {
    reveal,
    handlePointerEnter,
    handlePointerLeave,
    handleFocus,
    handleBlur,
    triggerTouchReveal,
  } = useAnglerFishReveal();

  return (
    <div className="pointer-events-none absolute right-3 bottom-[134px] z-[15] sm:right-8 sm:bottom-[96px] lg:right-14 lg:bottom-[104px] select-none">
      <button
        type="button"
        data-testid="abyss-angler-fish"
        data-revealed={reveal.isRevealed ? 'true' : 'false'}
        data-body-opacity={reveal.bodyOpacity.toFixed(3)}
        aria-label="Illuminate abyssal angler fish"
        aria-pressed={reveal.isRevealed}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onClick={triggerTouchReveal}
        className="angler-hitbox pointer-events-auto relative block aspect-[340/240] w-[196px] cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300/70 sm:w-[228px] lg:w-[248px]"
      >
        <span className="angler-drift-x block h-full w-full">
          <span className="angler-drift-y block h-full w-full">
            <span
              className="relative block h-full w-full transition-transform duration-[550ms] ease-out"
              style={{
                transform: `translate3d(0, ${reveal.isRevealed ? '-4px' : '0px'}, 0) rotate(${reveal.tiltDeg}deg)`,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[34%] top-[44%] block h-[240px] w-[260px] rounded-full transition-all duration-500 ease-out sm:h-[280px] sm:w-[300px]"
                style={{
                  opacity: reveal.castLightOpacity,
                  transform: `translate(-50%, -50%) scale(${reveal.isRevealed ? 1.1 : 0.78})`,
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(56, 232, 245, 0.22) 0%, rgba(14, 165, 233, 0.1) 34%, rgba(6, 56, 88, 0.03) 56%, transparent 70%)',
                }}
              />

              <span
                aria-hidden="true"
                data-testid="angler-lure-lamp"
                className="angler-lure-bob pointer-events-none absolute left-[15.88%] top-[17.5%] block h-[148px] w-[148px] sm:h-[172px] sm:w-[172px]"
              >
                <span
                  className="angler-lure-pulse block h-full w-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    opacity: reveal.lampGlowOpacity,
                    transform: `scale(${reveal.lampScale})`,
                    background:
                      'radial-gradient(circle, rgba(165, 243, 252, 0.62) 0%, rgba(56, 232, 245, 0.34) 20%, rgba(14, 165, 233, 0.14) 42%, rgba(8, 72, 108, 0.04) 60%, transparent 72%)',
                  }}
                />

                <span
                  className="absolute left-1/2 top-1/2 block h-[34px] w-[34px] rounded-full transition-transform duration-500 ease-out sm:h-[40px] sm:w-[40px]"
                  style={{
                    transform: `translate(-50%, -50%) scale(${reveal.isRevealed ? 1.38 : 1})`,
                    background:
                      'radial-gradient(circle, rgba(244, 254, 255, 0.98) 0%, rgba(154, 247, 255, 0.84) 28%, rgba(56, 232, 245, 0.28) 58%, transparent 76%)',
                  }}
                />

                <span
                  className="absolute left-1/2 top-1/2 block h-[9px] w-[8px] rounded-full transition-transform duration-500 ease-out sm:h-[10px] sm:w-[9px]"
                  style={{
                    background:
                      'radial-gradient(circle at 42% 38%, #ffffff 0%, #cffafe 58%, #38e8f5 100%)',
                    transform: `translate(-50%, -50%) scale(${reveal.isRevealed ? 1.24 : 1})`,
                  }}
                />
              </span>

              <svg
                viewBox="0 0 340 240"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="angler-silhouette-svg relative h-full w-full overflow-visible transition-opacity duration-[550ms] ease-out"
                style={{ opacity: reveal.bodyOpacity }}
              >
                <defs>
                  <radialGradient
                    id="angler-lamp-body"
                    cx="54"
                    cy="42"
                    r="265"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#5cecf7" stopOpacity="0.82" />
                    <stop offset="28%" stopColor="#17617f" stopOpacity="0.94" />
                    <stop offset="56%" stopColor="#08243a" stopOpacity="0.98" />
                    <stop offset="100%" stopColor="#020914" stopOpacity="0.98" />
                  </radialGradient>

                  <linearGradient
                    id="angler-jaw-shadow"
                    x1="66"
                    y1="110"
                    x2="178"
                    y2="195"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#020812" />
                    <stop offset="100%" stopColor="#06192c" />
                  </linearGradient>

                  <radialGradient
                    id="angler-fin-grad"
                    cx="54"
                    cy="42"
                    r="280"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#4adff0" stopOpacity="0.7" />
                    <stop offset="55%" stopColor="#0c3a56" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#031120" stopOpacity="0.62" />
                  </radialGradient>

                  <linearGradient
                    id="angler-brow-lit"
                    x1="54"
                    y1="38"
                    x2="195"
                    y2="105"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#a8f9ff" stopOpacity="0.85" />
                    <stop offset="48%" stopColor="#38d8ea" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#0a2e46" stopOpacity="0" />
                  </linearGradient>

                  <linearGradient id="angler-teeth-glint" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e6fdff" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#6beaf5" stopOpacity="0.78" />
                    <stop offset="100%" stopColor="#145875" stopOpacity="0.45" />
                  </linearGradient>
                </defs>

                <g className={reveal.isRevealed ? 'angler-fin-tail-active' : 'angler-fin-tail'}>
                  <path
                    d="M254 134 C278 118, 302 100, 326 96 C318 114, 312 124, 322 134 C308 139, 316 150, 328 164 C304 166, 282 158, 256 152 Z"
                    fill="url(#angler-fin-grad)"
                  />
                </g>

                <path
                  d="M174 86 C188 68, 206 60, 224 66 C218 76, 226 80, 240 82 C232 94, 242 100, 252 108 C228 114, 200 108, 174 98 Z"
                  fill="url(#angler-fin-grad)"
                />

                <path
                  d="M210 176 C224 192, 242 198, 258 194 C248 182, 246 174, 240 166 Z"
                  fill="url(#angler-fin-grad)"
                />

                <path
                  d="M138 92 C126 52, 98 20, 72 24 C58 26, 54 34, 54 42 C57 38, 63 31, 74 30 C96 27, 120 56, 131 94 Z"
                  fill="url(#angler-brow-lit)"
                />

                <path
                  d="M78 118 C86 96, 108 82, 144 82 C184 82, 222 98, 260 132 L260 152 C230 176, 194 192, 144 194 C102 195, 68 182, 54 166 C64 162, 76 164, 96 166 C116 168, 132 162, 140 150 C136 136, 118 128, 96 125 C88 124, 82 122, 78 118 Z"
                  fill="url(#angler-lamp-body)"
                />

                <path
                  d="M84 122 C110 124, 134 134, 142 150 C134 164, 112 170, 72 166 C86 154, 92 140, 84 122 Z"
                  fill="url(#angler-jaw-shadow)"
                  opacity="0.88"
                />

                <path
                  d="M84 114 C96 94, 122 84, 156 85 C182 86, 206 95, 226 108 C202 99, 176 92, 148 92 C119 92, 98 100, 84 114 Z"
                  fill="url(#angler-brow-lit)"
                />

                <path
                  d="M54 166 C66 172, 88 175, 112 172 C92 169, 72 166, 54 166 Z"
                  fill="#6beaf5"
                  opacity="0.4"
                />

                <g fill="url(#angler-teeth-glint)">
                  <path d="M84 122 L80 139 L89 124 Z" />
                  <path d="M95 124 L92 145 L102 126 Z" />
                  <path d="M108 127 L107 144 L114 129 Z" />
                  <path d="M120 131 L120 144 L125 133 Z" />
                  <path d="M130 136 L131 146 L135 138 Z" />
                </g>

                <g fill="url(#angler-teeth-glint)">
                  <path d="M63 164 L60 142 L70 164 Z" />
                  <path d="M75 166 L74 143 L83 166 Z" />
                  <path d="M89 167 L90 147 L96 167 Z" />
                  <path d="M103 167 L105 149 L110 166 Z" />
                  <path d="M117 165 L119 151 L123 164 Z" />
                  <path d="M129 160 L131 149 L134 158 Z" />
                </g>

                <circle cx="116" cy="112" r="4.2" fill="#03101d" />
                <circle cx="114.8" cy="110.8" r="1.7" fill="#c8fcff" opacity="0.92" />

                <g className={reveal.isRevealed ? 'angler-fin-pectoral-active' : 'angler-fin-pectoral'}>
                  <path
                    d="M174 148 C192 142, 212 144, 224 156 C210 166, 194 170, 176 162 Z"
                    fill="url(#angler-fin-grad)"
                  />
                </g>
              </svg>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
