import type { NavLinkItem } from '@/types/GlobalTypes';

export const THEME_STORAGE_KEY = 'pelagic-theme';
export const THEME_CHANGE_EVENT = 'pelagic-theme-change';

export const THEME_ICON_SRCS = {
  sun: '/images/darkLightIcons/sun.png',
  moon: '/images/darkLightIcons/moon.png',
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Tech Stack', href: '#tech-stack' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Journey', href: '#journey' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export const FOOTER_QUICK_LINKS: NavLinkItem[] = [
  { label: 'Tech Stack', href: '#tech-stack' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Journey', href: '#journey' },
  { label: 'Gallery', href: '#gallery' },
];
