'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { GALLERY_CATEGORIES, Gallery_Groups_alt } from '@/data/portfolioData';
import { useModalDialog } from '@/hooks/useModalDialog';
import type {
  GalleryAlbum,
  GalleryCategory,
  GallerySectionProps,
} from '@/types/GlobalTypes';
import { filterGalleryItems } from '@/utils/gallery';

export function GallerySection({ onLayoutChange, onModalOpenChange }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [selectedAlbum, setSelectedAlbum] = useState<GalleryAlbum | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const gridRef = useRef<HTMLDivElement | null>(null);
  const closeModalRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLButtonElement | null>(null);

  const visibleAlbums = useMemo(
    () => filterGalleryItems(Gallery_Groups_alt, activeCategory),
    [activeCategory],
  );

  const activePhoto = selectedAlbum
    ? (selectedAlbum.items[activePhotoIndex] ?? selectedAlbum.items[0] ?? null)
    : null;

  const handleOpenAlbum = useCallback(
    (album: GalleryAlbum, triggerEl: HTMLButtonElement) => {
      lastFocusedRef.current = triggerEl;
      setActivePhotoIndex(0);
      setSelectedAlbum(album);
    },
    [],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedAlbum(null);
    setActivePhotoIndex(0);
  }, []);

  const handlePrevPhoto = useCallback(() => {
    if (!selectedAlbum || selectedAlbum.items.length <= 1) return;
    const total = selectedAlbum.items.length;
    setActivePhotoIndex((prev) => (prev - 1 + total) % total);
  }, [selectedAlbum]);

  const handleNextPhoto = useCallback(() => {
    if (!selectedAlbum || selectedAlbum.items.length <= 1) return;
    const total = selectedAlbum.items.length;
    setActivePhotoIndex((prev) => (prev + 1) % total);
  }, [selectedAlbum]);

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

    const timer = window.setTimeout(onLayoutChange, 80);
    return () => clearTimeout(timer);
  }, [activeCategory, onLayoutChange]);

  useModalDialog({
    isOpen: Boolean(selectedAlbum),
    onClose: handleCloseModal,
    onModalOpenChange,
    closeButtonRef: closeModalRef,
    lastFocusedRef,
    onArrowLeft: handlePrevPhoto,
    onArrowRight: handleNextPhoto,
  });

  const hasMultiplePhotos = Boolean(selectedAlbum && selectedAlbum.items.length > 1);

  return (
    <section id="gallery" className="relative py-24 sm:py-32">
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
              A curated collection of albums from educational trips and learning journals. Select any album to browse its photos.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter gallery albums by category"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-xl border border-cyan-200/16 bg-[#051429]/85 p-1"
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

        <div
          ref={gridRef}
          data-testid="gallery-grid"
          data-count={visibleAlbums.length}
          className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleAlbums.map((album) => {
            const coverFailed = Boolean(failedImages[album.thumbnailUrl]);
            const photoCountLabel = `${album.items.length} ${album.items.length === 1 ? 'Photo' : 'Photos'}`;

            return (
              <article
                key={album.name}
                data-category={album.category}
                className="gallery-card-item group relative overflow-hidden rounded-2xl border border-sky-200/14 bg-[#06152c]/80 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_18px_48px_rgba(3,18,38,0.65)]"
              >
                <button
                  type="button"
                  onClick={(e) => handleOpenAlbum(album, e.currentTarget)}
                  aria-label={`Open album: ${album.name} (${photoCountLabel})`}
                  className="relative block aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
                >
                  {coverFailed ? (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a2542] via-[#061833] to-[#030d1f]" />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={album.thumbnailUrl}
                      alt={album.items[0]?.imageAlt ?? album.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [album.thumbnailUrl]: true }))
                      }
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-neutral-800/55 to-neutral-900/15 transition-opacity duration-300 group-hover:from-black/90"
                  />

                  <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-5">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] line-clamp-2 sm:text-xl">
                        {album.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium tracking-wide text-[#7ce8f8]">
                        {album.category}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-300 tabular-nums">
                        <Images className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
                        <span>{photoCountLabel}</span>
                      </p>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-200/25 bg-[#051830]/75 text-[#73d7ee] backdrop-blur-sm transition-all duration-200 group-hover:border-[#38e8f5] group-hover:bg-[#38e8f5] group-hover:text-[#031322]">
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {selectedAlbum &&
        activePhoto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-title"
            data-testid="gallery-modal"
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-[#020711]/86 p-4 sm:p-6"
            onClick={handleCloseModal}
          >
            <div
              className="relative my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-cyan-200/20 bg-[#051428] text-white shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#80cee6]">
                    <span>{selectedAlbum.category}</span>
                    <span className="mx-2 text-white/30" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums" data-testid="gallery-modal-counter">
                      {activePhotoIndex + 1} / {selectedAlbum.items.length}
                    </span>
                  </p>
                  <h3
                    id="gallery-modal-title"
                    className="mt-1 font-display text-lg font-bold text-white sm:text-xl"
                  >
                    {selectedAlbum.name}
                  </h3>
                </div>
                <button
                  ref={closeModalRef}
                  type="button"
                  aria-label="Close gallery preview"
                  onClick={handleCloseModal}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6">
                <div className="relative flex h-[46vh] min-h-[260px] max-h-[520px] w-full items-center justify-center px-14 sm:px-16">
                  {failedImages[activePhoto.imageUrl] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <span className="font-display text-base font-semibold text-white">
                        {activePhoto.imageAlt}
                      </span>
                      <span className="mt-1 text-xs text-[#87b8d4]">Image unavailable</span>
                    </div>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={activePhoto.id}
                      src={activePhoto.imageUrl}
                      alt={activePhoto.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [activePhoto.imageUrl]: true }))
                      }
                      className="max-h-full max-w-full rounded-xl object-contain"
                    />
                  )}

                  {hasMultiplePhotos && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevPhoto}
                        aria-label="Previous photo"
                        data-testid="gallery-modal-prev"
                        className="absolute left-0 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-200/25 bg-[#041226]/82 text-[#e8f8ff] shadow-lg backdrop-blur-sm transition-colors duration-200 hover:border-[#38e8f5] hover:bg-[#38e8f5] hover:text-[#031322] cursor-pointer sm:left-1 sm:h-11 sm:w-11"
                      >
                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextPhoto}
                        aria-label="Next photo"
                        data-testid="gallery-modal-next"
                        className="absolute right-0 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-200/25 bg-[#041226]/82 text-[#e8f8ff] shadow-lg backdrop-blur-sm transition-colors duration-200 hover:border-[#38e8f5] hover:bg-[#38e8f5] hover:text-[#031322] cursor-pointer sm:right-1 sm:h-11 sm:w-11"
                      >
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>

                <p className="mt-3 text-center text-xs text-[#9ec4dc]">
                  {activePhoto.imageAlt}
                </p>

                <div className="mt-4 overflow-x-auto pb-1">
                  <ul
                    aria-label="Photos in this album"
                    data-testid="gallery-modal-thumbnails"
                    className="mx-auto flex w-max items-center gap-2.5"
                  >
                    {selectedAlbum.items.map((photo, index) => {
                      const isSelected = index === activePhotoIndex;
                      return (
                        <li key={photo.id} className="shrink-0">
                          <button
                            type="button"
                            onClick={() => setActivePhotoIndex(index)}
                            aria-label={`View photo ${index + 1}: ${photo.imageAlt}`}
                            aria-current={isSelected ? 'true' : undefined}
                            className={`relative block h-14 w-20 overflow-hidden rounded-lg border-2 bg-[#071a33] transition-all duration-200 cursor-pointer sm:h-16 sm:w-24 ${
                              isSelected
                                ? 'border-[#38e8f5] opacity-100 ring-2 ring-[#38e8f5]/30'
                                : 'border-white/12 opacity-60 hover:border-cyan-200/45 hover:opacity-100'
                            }`}
                          >
                            {failedImages[photo.imageUrl] ? (
                              <span className="flex h-full w-full items-center justify-center text-[10px] text-[#87b8d4]">
                                {index + 1}
                              </span>
                            ) : (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={photo.imageUrl}
                                alt=""
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [photo.imageUrl]: true }))
                                }
                                className="h-full w-full object-cover"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
