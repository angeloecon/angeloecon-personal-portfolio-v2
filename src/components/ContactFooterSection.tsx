'use client';

import type { CSSProperties } from 'react';
import { ArrowUp, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { FOOTER_QUICK_LINKS } from '@/constants/navigation';
import { ABYSS_ORBS, ABYSS_PARTICLES } from '@/constants/oceanVisuals';
import { PORTFOLIO_PROFILE } from '@/data/portfolioData';
import { useContactForm } from '@/hooks/useContactForm';
import { useCurrentYear } from '@/hooks/useCurrentYear';
import type { ContactFooterSectionProps } from '@/types/GlobalTypes';
import { AbyssAnglerFish } from './AbyssAnglerFish';
import { AbyssSunkenShip3D } from './AbyssSunkenShip3D';

export function ContactFooterSection({ onNavigate }: ContactFooterSectionProps) {
  const currentYear = useCurrentYear();
  const {
    values,
    website,
    setWebsite,
    errors,
    isSubmitting,
    submitError,
    submittedPayload,
    handleFieldChange,
    handleSubmit,
    resetSubmission,
  } = useContactForm();

  return (
    <section
      id="contact"
      className="relative overflow-hidden pt-24 pb-14 sm:pt-32 sm:pb-16"
    >
      <div
        aria-hidden="true"
        data-testid="abyss-bioluminescent-orbs"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 54% at 40% 56%, rgba(22, 98, 134, 0.28) 0%, rgba(9, 48, 74, 0.13) 46%, transparent 78%)',
          }}
        />
        {ABYSS_ORBS.map((orb) => (
          <div
            key={orb.id}
            className="abyss-orb absolute rounded-full"
            style={
              {
                left: orb.left,
                top: orb.top,
                width: `${orb.size * 1.45}px`,
                height: `${orb.size * 1.45}px`,
                background: `radial-gradient(circle, ${orb.color} 0%, rgba(8, 56, 84, 0.04) 44%, transparent 72%)`,
                '--orb-duration': orb.duration,
                '--orb-delay': orb.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <AbyssSunkenShip3D />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {ABYSS_PARTICLES.map((particle) => (
          <span
            key={particle.id}
            className="abyss-particle absolute rounded-full bg-[#6ef2ff]"
            style={
              {
                left: particle.left,
                top: particle.top,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                boxShadow: particle.glow
                  ? '0 0 10px 2px rgba(72, 238, 255, 0.55)'
                  : 'none',
                '--drift-duration': particle.duration,
                '--drift-delay': particle.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <AbyssAnglerFish />

      <div className="pointer-events-none relative z-20 mx-auto max-w-[1240px] px-6">
        <div className="abyss-reveal grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="pointer-events-auto lg:col-span-5">
            <p className="font-mono text-xs tracking-wide text-[#5ce8f5] tabular-nums">
              The Abyss · 4,000m
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold tracking-tight text-white">
              Join Me in the Deep
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#a6c2d8]">
              Have an ambitious interactive site, or design
              engineering collaboration in mind? Send a transmission below and I
              will respond promptly.
            </p>

            <div className="mt-8 border-t border-cyan-200/12 pt-6">
              <p className="text-xs font-medium text-[#7fa7c4]">Direct Email</p>
              <a
                href={`mailto:${PORTFOLIO_PROFILE.email}`}
                className="mt-2 inline-flex items-center gap-2 font-display text-lg font-semibold text-[#6bf0fa] transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{PORTFOLIO_PROFILE.email}</span>
              </a>
            </div>

            <div className="mt-8">
              <p className="text-xs font-medium text-[#7fa7c4]">Elsewhere</p>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#cfe6f7]">
                {PORTFOLIO_PROFILE.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-[#38e8f5]"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pointer-events-auto relative lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-14 h-80 w-80 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(34, 211, 238, 0.16) 0%, rgba(14, 165, 233, 0.05) 42%, transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-14 h-72 w-80 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(45, 212, 191, 0.13) 0%, rgba(13, 148, 136, 0.04) 44%, transparent 72%)',
              }}
            />

            <div className="relative rounded-2xl border border-cyan-300/22 bg-[#041022]/90 p-6 sm:p-8 shadow-[0_0_64px_rgba(56,232,245,0.12)]">
              {submittedPayload ? (
                <div data-testid="contact-confirmation" className="py-4">
                  <div className="flex items-center gap-3 text-[#4cf0fc]">
                    <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-xl font-bold text-white">
                      Message Received
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#b2d0e6]">
                    Thank you,{' '}
                    <span className="font-semibold text-white">
                      {submittedPayload.name}
                    </span>
                    . Your message has been sent, and I&apos;ll reply to{' '}
                    <span className="font-mono text-[#7ceef7]">
                      {submittedPayload.email}
                    </span>{' '}
                    as soon as possible.
                  </p>
                  <div className="mt-5 rounded-xl border border-cyan-200/12 bg-[#020a17] p-4 text-sm text-[#c7e0f2]">
                    {submittedPayload.message}
                  </div>
                  <button
                    type="button"
                    onClick={resetSubmission}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-5 py-2.5 text-sm font-semibold text-[#7df4fc] transition-colors hover:bg-cyan-300/20 cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#d4e9f7]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      disabled={isSubmitting}
                      value={values.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className="mt-2 block w-full rounded-lg border border-cyan-200/18 bg-[#020a17] px-4 py-3 text-sm text-white placeholder-[#5d7f9c] transition-colors focus:border-[#38e8f5] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#ff9b9b]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[#d4e9f7]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      disabled={isSubmitting}
                      value={values.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className="mt-2 block w-full rounded-lg border border-cyan-200/18 bg-[#020a17] px-4 py-3 text-sm text-white placeholder-[#5d7f9c] transition-colors focus:border-[#38e8f5] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#ff9b9b]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#d4e9f7]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      disabled={isSubmitting}
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      placeholder="Tell me about your project, timeline, or collaboration idea..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="mt-2 block h-[140px] min-h-[140px] max-h-[140px] w-full resize-none overflow-y-auto rounded-lg border border-cyan-200/18 bg-[#020a17] px-4 py-3 text-sm text-white placeholder-[#5d7f9c] transition-colors focus:border-[#38e8f5] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#ff9b9b]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-[#ffb4b4]"
                    >
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#38e8f5] px-6 py-3 text-sm font-semibold text-[#031322] transition-colors duration-200 hover:bg-[#6df1fa] sm:w-auto cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <footer className="abyss-reveal pointer-events-auto mt-40 border-t border-cyan-200/12 pt-8 sm:mt-36">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-base font-bold text-white">
                {PORTFOLIO_PROFILE.name}
              </p>
              <p className="mt-1 text-xs text-[#799ab5]">
                © {currentYear} {PORTFOLIO_PROFILE.name}. All rights reserved.
              </p>
            </div>

            <nav
              aria-label="Footer quick links"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#9ec0d8]"
            >
              {FOOTER_QUICK_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.href);
                  }}
                  className="transition-colors hover:text-[#38e8f5]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('#hero')}
                className="inline-flex items-center gap-1 text-[#5eeaf6] transition-colors hover:text-white cursor-pointer"
              >
                <span>Back to Surface</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </footer>
      </div>
    </section>
  );
}
