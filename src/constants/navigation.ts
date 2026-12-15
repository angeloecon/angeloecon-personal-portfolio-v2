import type { DepthGaugeStop, NavLinkItem } from '@/types/GlobalTypes';

export const THEME_STORAGE_KEY = 'pelagic-theme';
export const THEME_CHANGE_EVENT = 'pelagic-theme-change';

export const THEME_ICON_SRCS = {
  sun: '/images/darkLightIcons/sun.png',
  moon: '/images/darkLightIcons/moon.png',
} as const;

export const NAV_RAIL_BREAKPOINT_PX = 1360;

export const MOBILE_NAV_TRANSITION = {
  closeDurationMs: 320,
  navigateDelayMs: 140,
} as const;

export const DEPTH_RAIL_CONFIG = {
  heightPx: 270,
  minorTicksPerSegment: 3,
} as const;

export const LENIS_SCROLL_CONFIG = {
  lerp: 0.075,
  wheelMultiplier: 1.0,
  touchMultiplier: 1.0,
  navigateDurationSec: 1.05,
} as const;

export const HERO_BRAND_DOCK_CONFIG = {
  dockOffsetBelowNavPx: 64,
  undockOffsetBelowNavPx: 96,
  minScrollToDockPx: 24,
  flightDurationSec: 0.48,
} as const;

export const DEPTH_GAUGE_STOPS: readonly DepthGaugeStop[] = [
  { id: 'hero', href: '#hero', depthMeters: 0, depthLabel: '0m', shortDepthLabel: '0m', label: 'Surface' },
  { id: 'tech-stack', href: '#tech-stack', depthMeters: 200, depthLabel: '200m', shortDepthLabel: '200m', label: 'Tech Stack' },
  { id: 'certificates', href: '#certificates', depthMeters: 1000, depthLabel: '1,000m', shortDepthLabel: '1k', label: 'Certificates' },
  { id: 'journey', href: '#journey', depthMeters: 2000, depthLabel: '2,000m', shortDepthLabel: '2k', label: 'Journey' },
  { id: 'gallery', href: '#gallery', depthMeters: 3000, depthLabel: '3,000m', shortDepthLabel: '3k', label: 'Gallery' },
  { id: 'contact', href: '#contact', depthMeters: 4000, depthLabel: '4,000m', shortDepthLabel: '4k', label: 'Abyss' },
];

export const FOOTER_QUICK_LINKS: NavLinkItem[] = [
  { label: 'Tech Stack', href: '#tech-stack' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Journey', href: '#journey' },
  { label: 'Gallery', href: '#gallery' },
];
