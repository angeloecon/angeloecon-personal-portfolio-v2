import { TECH_STACK_BUBBLES, type TechBubbleItem } from '../data/portfolioData';
import { computeBubbleTravel } from '../utils/oceanMath';

const SIZE_CLASSES: Record<TechBubbleItem['size'], string> = {
  lg: 'h-36 w-36 sm:h-44 sm:w-44 lg:h-48 lg:w-48',
  md: 'h-32 w-32 sm:h-36 sm:w-36 lg:h-40 lg:w-40',
  sm: 'h-28 w-28 sm:h-32 sm:w-32 lg:h-36 lg:w-36',
};

// Curated organic vertical & horizontal scatter offsets across the tall underwater field
// so bubbles feel naturally suspended without overlapping each other on desktop or mobile.
const SCATTER_OFFSETS: Array<{ desktopTop: string; align: string }> = [
  { desktopTop: 'lg:mt-8', align: 'justify-self-start sm:justify-self-center' },
  { desktopTop: 'lg:mt-36', align: 'justify-self-end sm:justify-self-center' },
  { desktopTop: 'lg:mt-14', align: 'justify-self-center' },
  { desktopTop: 'lg:mt-52', align: 'justify-self-start sm:justify-self-center' },
  { desktopTop: 'lg:mt-24', align: 'justify-self-end sm:justify-self-center' },
  { desktopTop: 'lg:mt-64', align: 'justify-self-center' },
  { desktopTop: 'lg:mt-20', align: 'justify-self-start sm:justify-self-center' },
  { desktopTop: 'lg:mt-56', align: 'justify-self-end sm:justify-self-center' },
  { desktopTop: 'lg:mt-16', align: 'justify-self-center' },
  { desktopTop: 'lg:mt-48', align: 'justify-self-center' },
];

export function TechStackSection() {
  return (
    <section
      id="tech-stack"
      data-testid="tech-stack-section"
      className="relative min-h-[155vh] lg:min-h-[180vh] overflow-hidden bg-gradient-to-b from-[#0e6c87]/94 via-transparent to-transparent pt-28 pb-36 sm:pt-36 sm:pb-44"
    >
      {/* Subtle Sunlit Underwater Caustic Rays (dissolving cleanly into teal) */}
      <div
        aria-hidden="true"
        className="caustic-rays pointer-events-none absolute inset-x-0 top-0 h-96 opacity-85"
      />

      <div className="relative mx-auto max-w-[1240px] px-6">
        {/* Clean Header — Title only, zero subheading paragraph */}
        <div>
          <p className="font-mono text-xs tracking-wide text-[#9ce8f5] tabular-nums">
            01 · Sunlight Zone · 200m
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.35rem)] font-bold tracking-tight text-[#f4fcff]">
            Tech Stack
          </h2>
        </div>

        {/* Tall Organically Scattered Glassmorphic Bubble Field */}
        <div
          data-testid="tech-bubbles-grid"
          className="mt-24 grid grid-cols-2 items-start gap-x-6 gap-y-20 sm:grid-cols-3 sm:gap-y-28 lg:mt-32 lg:grid-cols-5 lg:gap-x-8 lg:gap-y-36"
        >
          {TECH_STACK_BUBBLES.map((tech, index) => {
            const scatter = SCATTER_OFFSETS[index % SCATTER_OFFSETS.length];
            const travelY = computeBubbleTravel(tech.speedFactor);
            return (
              <div
                key={tech.id}
                data-testid={`tech-bubble-${tech.id}`}
                data-travel={travelY}
                data-wobble={tech.wobbleAmp}
                className={`tech-bubble-wrap flex items-center justify-center will-change-transform ${scatter.align} ${scatter.desktopTop}`}
              >
                <div
                  className={`tech-bubble-inner ocean-bubble relative flex flex-col items-center justify-center rounded-full p-4 text-center transition-transform duration-300 hover:scale-105 ${SIZE_CLASSES[tech.size]}`}
                >
                  <span className="font-mono text-xs font-medium tracking-wider text-[#b6f4ff]">
                    {tech.shortCode}
                  </span>
                  <span className="mt-1.5 font-display text-base font-semibold leading-tight text-white sm:text-lg">
                    {tech.name}
                  </span>
                  <span className="mt-1 text-[11px] leading-tight text-[#d0f3fb]/85">
                    {tech.category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
