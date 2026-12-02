'use client';

import { useState } from 'react';
import type { CertificateItem } from '../data/portfolioData';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

interface CertificateArtworkProps {
  certificate: CertificateItem;
  detailed?: boolean;
}

/**
 * Renders either the user's swapped [Certificate Image] (when certificate.imageUrl is set)
 * or a crisp high-resolution vector diploma plate with guilloché ocean linework and embossed seal.
 */
export function CertificateArtwork({ certificate, detailed = false }: CertificateArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (certificate.imageUrl && !imgError) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={certificate.imageUrl}
        alt={`${certificate.title} certificate issued by ${certificate.issuer}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0b2742] via-[#0e3557] to-[#081d33] p-5 sm:p-7 text-[#f0f9ff]">
      {/* Delicate Architectural Wave Guilloché SVG Backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 320"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        preserveAspectRatio="none"
      >
        <rect
          x="14"
          y="14"
          width="452"
          height="292"
          rx="8"
          stroke={certificate.accentHex}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <rect
          x="22"
          y="22"
          width="436"
          height="276"
          rx="5"
          stroke="#ffffff"
          strokeOpacity="0.14"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />
        <path
          d="M0 240 C95 205, 185 275, 290 235 C370 205, 430 245, 480 225"
          stroke={certificate.accentHex}
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M0 258 C110 228, 200 292, 310 254 C390 226, 440 264, 480 246"
          stroke="#ffffff"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
      </svg>

      {/* Top Row: Issuer + Credential ID */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/12 pb-3">
        <span className="text-[11px] font-medium tracking-wide text-[#a7dff0]">
          {certificate.issuer}
        </span>
        <span className="font-mono text-[11px] text-[#b8d8e8]/80 tabular-nums">
          {certificate.credentialId}
        </span>
      </div>

      {/* Center Diploma Title & Recipient */}
      <div className="relative z-10 my-auto py-4">
        <p className="text-[11px] font-medium text-[#8fd4ea]">Certificate of Distinction</p>
        <h4
          className={`mt-1.5 font-display font-bold leading-snug text-white ${
            detailed ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
          }`}
        >
          {certificate.title}
        </h4>
        {detailed && (
          <p className="mt-2.5 text-xs text-[#cde9f6]/90">
            Awarded to <span className="font-semibold text-white">{PORTFOLIO_PROFILE.name}</span>
          </p>
        )}
      </div>

      {/* Bottom Seal & Date */}
      <div className="relative z-10 flex items-end justify-between gap-4 pt-2">
        <div>
          <p className="text-[11px] text-[#9ecce0]">Issued {certificate.date}</p>
          {detailed && (
            <p className="mt-1 font-mono text-[10px] text-[#8ab7cd]">
              Verified Credential · Replace with [Certificate Image]
            </p>
          )}
        </div>
        {/* Embossed Emblem Seal */}
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border"
          style={{
            borderColor: `${certificate.accentHex}88`,
            backgroundColor: `${certificate.accentHex}22`,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8" stroke={certificate.accentHex} strokeWidth="1.5" />
            <path
              d="M8.5 12.2 L10.9 14.6 L15.8 9.6"
              stroke="#ffffff"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
