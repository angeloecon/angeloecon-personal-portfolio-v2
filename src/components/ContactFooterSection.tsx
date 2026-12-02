'use client';

import { useState, useSyncExternalStore, type CSSProperties, type FormEvent } from 'react';
import { ArrowUp, CheckCircle2, Mail, Send } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import {
  validateContactForm,
  type ContactFormValidation,
  type ContactFormValues,
} from '../utils/oceanMath';

interface ContactFooterSectionProps {
  onNavigate: (targetSelector: string) => void;
}

const subscribeNoop = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

// Deterministic floating deep-sea luminescent particles (zero layout jitter)
const ABYSS_PARTICLES = [
  { id: 'p1', left: '6%', top: '14%', size: 3.5, duration: '11s', delay: '0s', glow: true },
  { id: 'p2', left: '15%', top: '58%', size: 2.5, duration: '14s', delay: '1.5s', glow: false },
  { id: 'p3', left: '24%', top: '26%', size: 4.5, duration: '12s', delay: '3s', glow: true },
  { id: 'p4', left: '36%', top: '76%', size: 3, duration: '15s', delay: '0.8s', glow: false },
  { id: 'p5', left: '49%', top: '18%', size: 3.5, duration: '10.5s', delay: '2.2s', glow: true },
  { id: 'p6', left: '58%', top: '66%', size: 2.5, duration: '13.5s', delay: '4.1s', glow: false },
  { id: 'p7', left: '69%', top: '24%', size: 4, duration: '12.5s', delay: '1.1s', glow: true },
  { id: 'p8', left: '78%', top: '54%', size: 3, duration: '16s', delay: '2.8s', glow: true },
  { id: 'p9', left: '86%', top: '30%', size: 2.5, duration: '11.5s', delay: '0.4s', glow: false },
  { id: 'p10', left: '93%', top: '72%', size: 4, duration: '14.5s', delay: '3.6s', glow: true },
  { id: 'p11', left: '12%', top: '84%', size: 3, duration: '13s', delay: '2.0s', glow: true },
  { id: 'p12', left: '43%', top: '42%', size: 2.5, duration: '12s', delay: '5.0s', glow: false },
  { id: 'p13', left: '64%', top: '88%', size: 3.5, duration: '15.5s', delay: '1.7s', glow: true },
  { id: 'p14', left: '82%', top: '12%', size: 3, duration: '10s', delay: '4.5s', glow: false },
];

// Layered pulsing bioluminescent abyssal light orbs
const ABYSS_ORBS = [
  { id: 'orb-1', left: '6%', top: '10%', size: 280, color: 'rgba(20, 210, 232, 0.14)', duration: '11s', delay: '0s' },
  { id: 'orb-2', left: '72%', top: '14%', size: 360, color: 'rgba(42, 236, 248, 0.13)', duration: '13s', delay: '2.2s' },
  { id: 'orb-3', left: '42%', top: '52%', size: 320, color: 'rgba(14, 184, 212, 0.11)', duration: '10s', delay: '4.0s' },
  { id: 'orb-4', left: '84%', top: '68%', size: 260, color: 'rgba(56, 232, 245, 0.12)', duration: '12s', delay: '1.3s' },
  { id: 'orb-5', left: '18%', top: '72%', size: 220, color: 'rgba(22, 168, 208, 0.10)', duration: '9.5s', delay: '3.1s' },
];

export function ContactFooterSection({ onNavigate }: ContactFooterSectionProps) {
  const currentYear = useSyncExternalStore(subscribeNoop, getClientYear, getServerYear);
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormValidation['errors']>({});
  const [submittedPayload, setSubmittedPayload] = useState<ContactFormValues | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactForm(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmittedPayload({
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
    });
    setValues({ name: '', email: '', message: '' });
  };

  const handleFieldChange = (field: keyof ContactFormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden pt-24 pb-12 sm:pt-32 sm:pb-16"
    >
      {/* Layered Softly Pulsing Bioluminescent Light Orbs */}
      <div
        aria-hidden="true"
        data-testid="abyss-bioluminescent-orbs"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {ABYSS_ORBS.map((orb) => (
          <div
            key={orb.id}
            className="abyss-orb absolute rounded-full blur-3xl"
            style={
              {
                left: orb.left,
                top: orb.top,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                background: `radial-gradient(circle, ${orb.color} 0%, transparent 72%)`,
                '--orb-duration': orb.duration,
                '--orb-delay': orb.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Colossal Deep-Sea Leviathan Silhouette gliding slowly behind the Abyss content */}
      <div
        aria-hidden="true"
        data-testid="abyss-leviathan"
        className="abyss-leviathan-parallax pointer-events-none absolute inset-x-0 top-10 bottom-10 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <div className="leviathan-glide w-[132%] max-w-[1680px] min-w-[820px] opacity-90">
          <svg
            viewBox="0 0 1600 560"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full"
          >
            <defs>
              {/* Deep abyssal body gradient — colossal shadow with subtle bioluminescent underglow */}
              <linearGradient id="leviathan-body" x1="120" y1="220" x2="1480" y2="340" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#041930" stopOpacity="0.88" />
                <stop offset="38%" stopColor="#031328" stopOpacity="0.92" />
                <stop offset="76%" stopColor="#020c1c" stopOpacity="0.84" />
                <stop offset="100%" stopColor="#010712" stopOpacity="0.48" />
              </linearGradient>

              <linearGradient id="leviathan-rim" x1="140" y1="160" x2="1420" y2="320" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#5ef2ff" stopOpacity="0.42" />
                <stop offset="35%" stopColor="#28c7e0" stopOpacity="0.24" />
                <stop offset="75%" stopColor="#148cb8" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#0c4c78" stopOpacity="0" />
              </linearGradient>

              <radialGradient id="leviathan-aura" cx="0.28" cy="0.48" r="0.45">
                <stop offset="0%" stopColor="#2de4f5" stopOpacity="0.14" />
                <stop offset="55%" stopColor="#0e7aa8" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#020611" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="leviathan-eye-bloom" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#a8fcff" stopOpacity="0.95" />
                <stop offset="40%" stopColor="#38e8f5" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#38e8f5" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Distant pelagic ambient halo behind the leviathan's head & flank */}
            <ellipse cx="480" cy="275" rx="460" ry="185" fill="url(#leviathan-aura)" />

            {/* Far Pectoral Fin (subtle depth layer) */}
            <path
              d="M465 316 C510 382, 588 432, 690 456 C630 412, 594 374, 574 328 Z"
              fill="#020c1b"
              fillOpacity="0.72"
            />

            {/* Main Elongated Majestic Deep-Ocean Leviathan Silhouette */}
            <path
              d="M112 246
                 C146 196, 224 156, 336 146
                 C460 135, 574 154, 692 178
                 C796 199, 916 200, 1054 220
                 C1176 238, 1278 242, 1372 224
                 C1426 214, 1482 174, 1542 134
                 C1514 198, 1476 234, 1432 254
                 C1482 284, 1528 326, 1558 386
                 C1488 344, 1424 306, 1364 288
                 C1260 278, 1148 294, 1020 304
                 C888 314, 756 336, 616 346
                 C462 356, 314 344, 212 316
                 C156 300, 122 276, 112 246 Z"
              fill="url(#leviathan-body)"
              stroke="url(#leviathan-rim)"
              strokeWidth="1.8"
            />

            {/* Sweeping Dorsal Crest Spine */}
            <path
              d="M440 150 C524 114, 622 104, 728 134 C664 146, 618 158, 560 166 Z"
              fill="#03152a"
              fillOpacity="0.88"
              stroke="url(#leviathan-rim)"
              strokeWidth="1.2"
            />

            {/* Graceful Fore Pectoral Fin sweeping downward */}
            <path
              d="M360 326 C408 408, 492 478, 612 510 C554 456, 514 402, 488 338 Z"
              fill="#041930"
              fillOpacity="0.92"
              stroke="rgba(76, 232, 248, 0.22)"
              strokeWidth="1.4"
            />

            {/* Faint Bioluminescent Lateral Markings & Photophore Constellations */}
            <g className="leviathan-biolum">
              <path
                d="M276 254 C394 236, 536 242, 682 254 C826 266, 976 258, 1138 258"
                stroke="#4ceef9"
                strokeOpacity="0.28"
                strokeWidth="2"
                strokeDasharray="6 14 2 10"
                strokeLinecap="round"
              />
              <path
                d="M322 280 C448 272, 578 278, 726 284 C862 290, 998 282, 1106 276"
                stroke="#38e8f5"
                strokeOpacity="0.18"
                strokeWidth="1.5"
                strokeDasharray="3 16"
                strokeLinecap="round"
              />

              {/* Subtle Glowing Photophore Nodes along the flank */}
              <circle cx="318" cy="236" r="2.6" fill="#6ff5ff" fillOpacity="0.58" />
              <circle cx="378" cy="228" r="2.2" fill="#5ce8f5" fillOpacity="0.52" />
              <circle cx="446" cy="230" r="2.8" fill="#7df8ff" fillOpacity="0.55" />
              <circle cx="524" cy="238" r="2.3" fill="#5ce8f5" fillOpacity="0.48" />
              <circle cx="608" cy="244" r="2.5" fill="#7df8ff" fillOpacity="0.45" />
              <circle cx="702" cy="250" r="2.1" fill="#4ceef9" fillOpacity="0.4" />
              <circle cx="806" cy="254" r="2.3" fill="#4ceef9" fillOpacity="0.36" />
              <circle cx="920" cy="258" r="2.0" fill="#38e8f5" fillOpacity="0.32" />

              {/* Distant Glowing Abyssal Eye */}
              <circle cx="218" cy="232" r="18" fill="url(#leviathan-eye-bloom)" />
              <circle cx="218" cy="232" r="3.4" fill="#c6feff" />
            </g>
          </svg>
        </div>
      </div>

      {/* Drifting Bioluminescent Abyssal Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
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
                boxShadow: particle.glow ? '0 0 10px 2px rgba(72, 238, 255, 0.55)' : 'none',
                '--drift-duration': particle.duration,
                '--drift-delay': particle.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-[1240px] px-6">
        <div className="abyss-reveal grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Join Me / Contact Narrative & Socials */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs tracking-wide text-[#5ce8f5] tabular-nums">
              05 · The Abyss · 4,000m
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold tracking-tight text-white">
              Join Me in the Deep
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#a6c2d8]">
              Have an ambitious interactive site, 3D concept, or design engineering collaboration in mind? Send a transmission below and I will respond promptly.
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

          {/* Right Column: Clean Validated Contact Form with Ambient Deep-Sea Light Blooms */}
          <div className="relative lg:col-span-7">
            {/* Ambient Cyan/Teal Bioluminescent Light Blooms behind the Contact Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-64 w-64 rounded-full bg-cyan-400/18 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -left-8 h-56 w-72 rounded-full bg-teal-400/14 blur-3xl"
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
                    Thank you, <span className="font-semibold text-white">{submittedPayload.name}</span>. Your note has been logged and a confirmation can be routed to{' '}
                    <span className="font-mono text-[#7ceef7]">{submittedPayload.email}</span>.
                  </p>
                  <div className="mt-5 rounded-xl border border-cyan-200/12 bg-[#020a17] p-4 text-sm text-[#c7e0f2]">
                    {submittedPayload.message}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmittedPayload(null)}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-5 py-2.5 text-sm font-semibold text-[#7df4fc] transition-colors hover:bg-cyan-300/20 cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                      value={values.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className="mt-2 block w-full rounded-lg border border-cyan-200/18 bg-[#020a17] px-4 py-3 text-sm text-white placeholder-[#5d7f9c] transition-colors focus:border-[#38e8f5] focus:outline-none"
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
                      value={values.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className="mt-2 block w-full rounded-lg border border-cyan-200/18 bg-[#020a17] px-4 py-3 text-sm text-white placeholder-[#5d7f9c] transition-colors focus:border-[#38e8f5] focus:outline-none"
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
                      rows={4}
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      placeholder="Tell me about your project, timeline, or collaboration idea..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="mt-2 block w-full resize-y rounded-lg border border-cyan-200/18 bg-[#020a17] px-4 py-3 text-sm text-white placeholder-[#5d7f9c] transition-colors focus:border-[#38e8f5] focus:outline-none"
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

                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#38e8f5] px-6 py-3 text-sm font-semibold text-[#031322] transition-colors duration-200 hover:bg-[#6df1fa] sm:w-auto cursor-pointer"
                  >
                    <span>Send Message</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Sleek Abyssal Footer */}
        <footer className="abyss-reveal mt-24 border-t border-cyan-200/12 pt-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-base font-bold text-white">
                {PORTFOLIO_PROFILE.name}
              </p>
              <p className="mt-1 text-xs text-[#799ab5]">
                © {currentYear} {PORTFOLIO_PROFILE.name}. All rights reserved.
              </p>
            </div>

            <nav aria-label="Footer quick links" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#9ec0d8]">
              <a
                href="#tech-stack"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#tech-stack');
                }}
                className="transition-colors hover:text-[#38e8f5]"
              >
                Tech Stack
              </a>
              <a
                href="#certificates"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#certificates');
                }}
                className="transition-colors hover:text-[#38e8f5]"
              >
                Certificates
              </a>
              <a
                href="#journey"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#journey');
                }}
                className="transition-colors hover:text-[#38e8f5]"
              >
                Journey
              </a>
              <a
                href="#gallery"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#gallery');
                }}
                className="transition-colors hover:text-[#38e8f5]"
              >
                Gallery
              </a>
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
