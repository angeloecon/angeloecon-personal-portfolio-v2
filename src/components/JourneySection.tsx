import { JOURNEY_MILESTONES } from '../data/portfolioData';

export function JourneySection() {
  return (
    <section
      id="journey"
      data-testid="journey-section"
      className="relative py-28 sm:py-36"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-wide text-[#7cd1ee] tabular-nums">
            03 · Midnight Zone · 1,800m
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.95rem,3.4vw,3rem)] font-bold tracking-tight text-[#f0f9ff]">
            The Journey So Far
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#a8c8df]">
            Key chapters across engineering, interactive design, and visual computing — tracked live as you descend the ocean trench.
          </p>
        </div>

        {/* Sequential Vertical Timeline with Live Scroll-Tracked Glowing Progress Rail */}
        <div
          data-testid="journey-timeline-track"
          className="relative mt-16 pl-9 sm:pl-14"
        >
          {/* Dim Base Track Line */}
          <div
            aria-hidden="true"
            className="absolute top-3 bottom-3 left-3 w-[2px] rounded-full bg-cyan-200/15 sm:left-4"
          />

          {/* Glowing Real-Time Scroll Progress Line (scaled via GSAP ScrollTrigger scrub) */}
          <div
            aria-hidden="true"
            data-testid="journey-tracker-line"
            className="journey-tracker-line absolute top-3 bottom-3 left-3 w-[2px] origin-top rounded-full will-change-transform sm:left-4"
            style={{ transform: 'scaleY(0)' }}
          />

          {/* Glowing Traveling Active Indicator Dot (moves down rail in real time) */}
          <span
            aria-hidden="true"
            data-testid="journey-tracker-dot"
            className="journey-tracker-dot pointer-events-none absolute top-3 left-[7px] z-20 h-3.5 w-3.5 rounded-full will-change-transform sm:left-[11px]"
          />

          <ol className="space-y-12 sm:space-y-16">
            {JOURNEY_MILESTONES.map((item) => (
              <li
                key={item.id}
                data-testid="journey-milestone"
                className="journey-milestone relative will-change-transform"
              >
                {/* Static Milestone Node Anchor along the rail */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] top-3 h-3 w-3 rounded-full border-2 border-[#38e8f5]/75 bg-[#061833] sm:-left-[45px]"
                />

                <article className="rounded-2xl border border-sky-200/12 bg-[#071b36]/78 p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#89bedb]">
                    <span className="font-mono font-medium text-[#70d8f2] tabular-nums">
                      {item.date}
                    </span>
                    <span className="font-mono text-[#7ca4be] tabular-nums">
                      {item.depthTag}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-xl font-bold text-white sm:text-2xl">
                    {item.company}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-[#8cb6cf]">
                    {item.location}
                  </p>

                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#bdd6e8] sm:text-[15px]">
                    {item.description}
                  </p>

                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#70d8f2]/90">
                      Key Learnings
                    </p>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#9cc2d9]">
                      {item.keylearnings.map((learning) => (
                        <li key={learning} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#38e8f5]"
                          />
                          <span>{learning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
