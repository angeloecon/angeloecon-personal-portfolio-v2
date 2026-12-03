import type { GalleryCategory } from '@/types/GlobalTypes';

export function filterGalleryItems<T extends { category: Exclude<GalleryCategory, 'All'> }>(
  items: readonly T[],
  category: GalleryCategory,
): T[] {
  if (category === 'All') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}
