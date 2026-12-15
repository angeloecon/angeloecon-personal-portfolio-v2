'use client';

import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { CERTIFICATES } from '@/data/portfolioData';
import { useModalDialog } from '@/hooks/useModalDialog';
import type { CertificateItem, CertificatesSectionProps } from '@/types/GlobalTypes';
import { CertificateArtwork } from './CertificateArtwork';

export function CertificatesSection({ onModalOpenChange }: CertificatesSectionProps) {
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLButtonElement | null>(null);

  const handleClose = useCallback(() => {
    setSelectedCert(null);
  }, []);

  useModalDialog({
    isOpen: Boolean(selectedCert),
    onClose: handleClose,
    onModalOpenChange,
    closeButtonRef,
    lastFocusedRef,
  });

  return (
    <section id="certificates" className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-cyan-200/12 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.85rem)] font-bold leading-[1.15] tracking-[0.02em] text-[#f4fcff]">
              Certificates & Honors
            </h2>
            <p className="mt-2 font-mono text-xs tracking-wide text-[#91c4dc] tabular-nums">
              1,000m · Twilight Zone
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#bedff0]">
              Courses and industry certifications I&apos;ve completed. Click any card to view the full certificate.
            </p>
          </div>
          <p className="font-mono text-xs text-[#91c4dc] tabular-nums">
            {CERTIFICATES.length} Credentials
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-9">
          {CERTIFICATES.map((cert, index) => {
            const side = index % 2 === 0 ? 'left' : 'right';
            return (
              <div
                key={cert.id}
                data-side={side}
                className={`cert-interlace-card will-change-transform ${
                  side === 'right' ? 'md:mt-10' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    lastFocusedRef.current = e.currentTarget;
                    setSelectedCert(cert);
                  }}
                  aria-label={`Inspect certificate: ${cert.title} from ${cert.issuer}`}
                  className="group block w-full overflow-hidden rounded-2xl border border-cyan-200/16 bg-[#072642]/70 text-left transition-all duration-200 hover:border-cyan-200/40 hover:-translate-y-1 cursor-pointer"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/10">
                    <CertificateArtwork certificate={cert} />
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs font-medium text-[#8ad9ee]">
                        <span>{cert.issuer}</span>
                        <span className="mx-2 text-white/30" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums">{cert.date}</span>
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#c9f0fb] transition-transform duration-200 group-hover:translate-x-0.5">
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-sans text-lg font-semibold leading-snug text-white sm:text-xl">
                      {cert.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#b2d4e8]">
                      {cert.summary}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {selectedCert &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
            data-testid="certificate-modal"
            data-lenis-prevent
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-[#020814]/84 p-4 sm:p-6"
            onClick={handleClose}
          >
            <div
              className="relative my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-200/25 bg-[#061c34] text-[#eef8ff] shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                <div>
                  <p className="text-xs font-medium text-[#84d8ee]">
                    <span>{selectedCert.issuer}</span>
                    <span className="mx-2 text-white/30" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums">{selectedCert.date}</span>
                  </p>
                  <h3
                    id="certificate-modal-title"
                    className="mt-1 font-sans text-xl font-bold text-white"
                  >
                    {selectedCert.title}
                  </h3>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close certificate modal"
                  onClick={handleClose}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-cyan-200/20">
                  <CertificateArtwork key={selectedCert.id} certificate={selectedCert} detailed />
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-relaxed text-[#bddbf0]">
                    {selectedCert.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-[#91bed6]">
                  {selectedCert.credentialId ? (
                    <span className="font-mono tabular-nums">
                      Credential ID: {selectedCert.credentialId}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-lg bg-[#38e8f5] px-4 py-2 text-xs font-semibold text-[#031322] transition-colors hover:bg-[#6ff0fa] cursor-pointer"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
