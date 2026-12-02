'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowUpRight, X } from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  type GalleryCategory,
  type GalleryItem,
} from '../data/portfolioData';
import { filterGalleryItems } from '../utils/oceanMath';

interface GallerySectionProps {
  onLayoutChange: () => void;
  onModalOpenChange?: (isOpen: boolean) => void;
}

export function GallerySection({ onLayoutChange, onModalOpenChange }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [selectedWork, setSelectedWork] = useState<GalleryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const gridRef = useRef<HTMLDivElement | null>(null);
  const closeModalRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLButtonElement | null>(null);

  const visibleItems = useMemo(
    () => filterGalleryItems(GALLERY_ITEMS, activeCategory),
    [activeCategory],
  );

  // Smooth GSAP re-entrance transition whenever the active filter changes
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const cards = gridEl.querySelectorAll('.gallery-card-item');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced && cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 20, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform',
        },
      );
    }

    // Refresh Locomotive Scroll & ScrollTrigger heights after filtered grid reflows
    const timer = window.setTimeout(() => {
      onLayoutChange();
    }, 80);
    return () => clearTimeout(timer);
  }, [activeCategory, onLayoutChange]);

  useEffect(() => {
    if (!selectedWork) {
      onModalOpenChange?.(false);
      return;
    }

    onModalOpenChange?.(true);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedWork(null);
    };
    window.addEventListener('keydown', handleKey);
    closeModalRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', handleKey);
      onModalOpenChange?.(false);
      lastFocusedRef.current?.focus();
    };
  }, [selectedWork, onModalOpenChange]);

  return (
    <section
      id="gallery"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-wide text-[#6ccae8] tabular-nums">
              04 · Deep Midnight · 2,800m
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.95rem,3.4vw,3rem)] font-bold tracking-tight text-[#f0f9ff]">
              Selected Gallery
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#a2c2da]">
              A curated showcase of visual studies, design systems, and 3D explorations. Filter by expedition chapter below.
            </p>
          </div>

          {/* Interactive Category Sorter Buttons */}
          <div
            role="group"
            aria-label="Filter gallery by journey"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-cyan-200/16 bg-[#051429]/85 p-1"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#38e8f5] text-[#031322]'
                      : 'text-[#b9d9ee] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Filterable Showcase Grid */}
        <div
          ref={gridRef}
          data-testid="gallery-grid"
          data-count={visibleItems.length}
          className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleItems.map((item) => (
            <article
              key={item.id}
              data-category={item.category}
              className="gallery-card-item group overflow-hidden rounded-2xl border border-sky-200/14 bg-[#06152c]/80 transition-colors duration-200 hover:border-cyan-300/35"
            >
              <button
                type="button"
                onClick={(e) => {
                  lastFocusedRef.current = e.currentTarget;
                  setSelectedWork(item);
                }}
                aria-label={`Inspect gallery work: ${item.title}`}
                className="block w-full text-left cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a2342]">
                  {failedImages[item.id] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0a2542] to-[#041021] p-6 text-center">
                      <span className="font-display text-base font-semibold text-white">
                        {item.title}
                      </span>
                      <span className="mt-1 text-xs text-[#87b8d4]">{item.discipline}</span>
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#87bdd9]">
                    <span>
                      {item.category}
                      <span className="mx-1.5 text-white/25" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums">{item.year}</span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#73d7ee] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-[#7ab1cf]">
                    {item.discipline}
                  </p>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#afcce0]">
                    {item.summary}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Dedicated Top-Level Lightbox Modal (Portaled to document.body outside Locomotive Scroll) */}
      {selectedWork &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-title"
            data-testid="gallery-modal"
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-[#020711]/86 p-4 sm:p-6"
            onClick={() => setSelectedWork(null)}
          >
            <div
              className="relative my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-cyan-200/20 bg-[#051428] text-white shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                <div>
                  <p className="text-xs text-[#80cee6]">
                    <span>{selectedWork.category}</span>
                    <span className="mx-2 text-white/30" aria-hidden="true">
                      ·
                    </span>
                    <span>{selectedWork.discipline}</span>
                    <span className="mx-2 text-white/30" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums">{selectedWork.year}</span>
                  </p>
                  <h3
                    id="gallery-modal-title"
                    className="mt-1 font-display text-xl font-bold text-white"
                  >
                    {selectedWork.title}
                  </h3>
                </div>
                <button
                  ref={closeModalRef}
                  type="button"
                  aria-label="Close gallery preview"
                  onClick={() => setSelectedWork(null)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#071a33]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedWork.imageUrl}
                    alt={selectedWork.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-5 text-sm leading-relaxed text-[#bdd8ec]">
                  {selectedWork.summary}
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
