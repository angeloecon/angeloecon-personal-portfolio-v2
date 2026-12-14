import {
  BUBBLE_SIZE_CLASSES,
  DESKTOP_STAGGER_CLASSES,
} from '@/constants/oceanVisuals';
import { TECH_STACK_BUBBLES } from '@/data/portfolioData';
import { TechBubbleBurstCanvas } from './TechBubbleBurstCanvas';
import { TechIcon } from './TechIcons';

export function TechStackSection() {
  return (
    <section
      id="tech-stack"
      data-testid="tech-stack-section"
      className="tech-stack-ocean-bg relative z-10 -mt-[3px] flex min-h-[90vh] flex-col justify-center overflow-hidden py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="caustic-rays pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-80"
      />

      <TechBubbleBurstCanvas />

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-6">
        <div className="mb-14 sm:mb-18">
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold leading-[1.15] tracking-[0.02em] text-[#f4fcff]">
            Tech Stack
          </h2>
          <p className="mt-2 font-mono text-xs tracking-wide text-[#9ce8f5]/85 tabular-nums">
            200m · Sunlight Zone
          </p>
        </div>

        <div
          data-testid="tech-bubbles-grid"
          className="mx-auto grid max-w-[980px] grid-cols-3 items-start justify-items-center gap-x-4 gap-y-9 md:flex md:flex-wrap md:justify-center md:gap-x-5 md:gap-y-10 lg:gap-x-7 lg:gap-y-11"
        >
          {TECH_STACK_BUBBLES.map((tech) => {
            const staggerClass = DESKTOP_STAGGER_CLASSES[tech.desktopOffsetY] ?? 'lg:mt-0';
            return (
              <div
                key={tech.id}
                data-testid={`tech-bubble-${tech.id}`}
                className={`tech-bubble-wrap flex flex-col items-center will-change-transform md:w-[126px] lg:w-[168px] ${staggerClass}`}
              >
                <div
                  data-float-amp={tech.floatAmp}
                  data-float-duration={tech.floatDuration}
                  data-float-delay={tech.floatDelay}
                  className="tech-bubble-float group flex flex-col items-center will-change-transform"
                >
                  <div
                    tabIndex={0}
                    role="img"
                    aria-label={tech.name}
                    title={tech.name}
                    className={`ocean-bubble tech-icon-bubble relative flex items-center justify-center rounded-full p-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38e8f5] ${BUBBLE_SIZE_CLASSES[tech.size]}`}
                  >
                    <TechIcon
                      icon={tech.id}
                      className="h-8 w-8 sm:h-10 sm:w-10 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-3 text-center text-xs font-medium tracking-wide text-[#d4f4ff]/90 transition-colors duration-200 group-hover:text-white">
                    {tech.name}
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
