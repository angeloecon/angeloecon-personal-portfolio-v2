export function SunkenShipBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-testid="abyss-sunken-ship"
      className="abyss-ship-parallax pointer-events-none absolute inset-x-0 bottom-0 top-12 z-0 flex items-end justify-center overflow-hidden select-none"
    >
      <div className="w-[118%] max-w-[1560px] min-w-[780px] opacity-85">
        <svg
          viewBox="0 0 1600 620"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <defs>
            <linearGradient
              id="ship-seafloor"
              x1="800"
              y1="450"
              x2="800"
              y2="620"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#04182d" stopOpacity="0.62" />
              <stop offset="55%" stopColor="#020d1d" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#010610" stopOpacity="0.96" />
            </linearGradient>

            <linearGradient
              id="ship-hull"
              x1="360"
              y1="260"
              x2="1080"
              y2="540"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#082b4a" stopOpacity="0.82" />
              <stop offset="48%" stopColor="#051c33" stopOpacity="0.90" />
              <stop offset="100%" stopColor="#020e1f" stopOpacity="0.84" />
            </linearGradient>

            <linearGradient
              id="ship-rim"
              x1="320"
              y1="110"
              x2="1120"
              y2="500"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#7cf6ff" stopOpacity="0.46" />
              <stop offset="45%" stopColor="#3ad3eb" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#127ba8" stopOpacity="0.10" />
            </linearGradient>

            <radialGradient id="ship-glow" cx="0.45" cy="0.58" r="0.42">
              <stop offset="0%" stopColor="#2ee6f7" stopOpacity="0.19" />
              <stop offset="55%" stopColor="#0f7fab" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#020611" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="720" cy="360" rx="520" ry="200" fill="url(#ship-glow)" />

          <path
            d="M0 548 C220 510, 420 538, 690 506 C960 474, 1220 524, 1600 492 L1600 620 L0 620 Z"
            fill="#031325"
            fillOpacity="0.58"
          />

          <g transform="translate(80, 18) rotate(-7.5 640 420)">
            <path
              d="M474 404 L490 182 L498 184 L486 404 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1.2"
            />
            <path
              d="M424 236 L556 220 L558 227 L426 242 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1"
            />

            <path
              d="M642 406 L658 98 L669 102 L658 406 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1.4"
            />
            <path
              d="M636 174 L688 170 L682 186 L642 189 Z"
              fill="#04192e"
              stroke="url(#ship-rim)"
              strokeWidth="1.1"
            />
            <path
              d="M542 214 L778 186 L780 194 L544 222 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1.1"
            />
            <path
              d="M566 294 L758 274 L760 282 L568 302 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1"
            />

            <path
              d="M824 398 L836 226 L845 229 L836 398 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1.2"
            />
            <path
              d="M786 286 L892 268 L894 274 L788 292 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1"
            />

            <path
              d="M556 218 C598 242, 624 252, 646 282 C610 278, 578 262, 556 218 Z"
              fill="#0a3354"
              fillOpacity="0.34"
            />
            <path
              d="M666 198 C714 218, 742 232, 766 264 C724 260, 692 246, 666 198 Z"
              fill="#0a3354"
              fillOpacity="0.28"
            />
            <g stroke="#5ee8f7" strokeOpacity="0.16" strokeWidth="1">
              <line x1="660" y1="114" x2="494" y2="196" />
              <line x1="660" y1="114" x2="838" y2="236" />
              <line x1="494" y1="196" x2="318" y2="338" />
              <line x1="660" y1="184" x2="540" y2="404" />
              <line x1="660" y1="184" x2="764" y2="404" />
              <line x1="838" y1="236" x2="962" y2="384" />
            </g>

            <path
              d="M398 394 L270 318 L275 310 L414 384 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1.2"
            />

            <path
              d="M362 384 L452 384 L474 402 L826 396 L866 364 L992 356 C986 416, 954 476, 904 512 L454 516 C406 486, 376 442, 362 384 Z"
              fill="url(#ship-hull)"
              stroke="url(#ship-rim)"
              strokeWidth="1.7"
            />

            <g className="sunken-ship-biolum">
              <path
                d="M474 404 L824 398"
                stroke="#6cf4ff"
                strokeOpacity="0.34"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="520" cy="438" r="4" fill="#6bf2ff" fillOpacity="0.45" />
              <circle cx="576" cy="438" r="3.6" fill="#5ce8f5" fillOpacity="0.38" />
              <circle cx="634" cy="437" r="4" fill="#6bf2ff" fillOpacity="0.42" />
              <circle cx="692" cy="436" r="3.6" fill="#5ce8f5" fillOpacity="0.36" />
              <circle cx="750" cy="435" r="3.8" fill="#6bf2ff" fillOpacity="0.38" />
              <rect x="892" y="388" width="16" height="10" rx="2" fill="#6cf4ff" fillOpacity="0.32" />
              <rect x="920" y="386" width="16" height="10" rx="2" fill="#5ce8f5" fillOpacity="0.28" />
              <rect x="948" y="384" width="14" height="10" rx="2" fill="#5ce8f5" fillOpacity="0.24" />
            </g>
          </g>

          <path
            d="M0 572 C240 532, 480 518, 760 546 C1040 574, 1320 516, 1600 548 L1600 620 L0 620 Z"
            fill="url(#ship-seafloor)"
          />
        </svg>
      </div>
    </div>
  );
}
