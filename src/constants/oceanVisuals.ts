import type {
  AbyssOrb,
  AbyssParticle,
  AmbientFishLane,
  TechBubbleItem,
  WreckRibSpec,
} from '@/types/GlobalTypes';

export const ANGLER_TOUCH_REVEAL_MS = 2500;

export const SUNKEN_SHIP_COLORS = {
  fog: 0x020611,
  hemiSky: 0x1f6d8c,
  hemiGround: 0x01050c,
  backLight: 0x2d8fb0,
  frontLight: 0x0e3d59,
  hull: 0x0a2135,
  darkTimber: 0x061524,
  mast: 0x0c273d,
  sail: 0x10324a,
  seabed: 0x030b16,
} as const;

export const SUNKEN_SHIP_RIBS: readonly WreckRibSpec[] = [
  { x: -0.95, y: 1.55, z: 1.05, rz: 0.14, s: 1.0 },
  { x: -0.45, y: 1.38, z: 1.08, rz: -0.1, s: 0.85 },
  { x: 0.05, y: 1.32, z: 1.06, rz: 0.22, s: 0.92 },
  { x: 0.55, y: 1.48, z: 1.05, rz: -0.18, s: 1.05 },
  { x: -0.65, y: 1.45, z: -1.04, rz: 0.1, s: 0.95 },
  { x: 0.35, y: 1.42, z: -1.04, rz: -0.15, s: 0.88 },
];

export const INTERACTIVE_CURSOR_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])';

export const CONTACT_FIELD_LIMITS = {
  maxNameLength: 120,
  maxEmailLength: 254,
  maxMessageLength: 5000,
} as const;

export const BUBBLE_SIZE_CLASSES: Record<TechBubbleItem['size'], string> = {
  sm: 'h-[68px] w-[68px] sm:h-[78px] sm:w-[78px] lg:h-[80px] lg:w-[80px]',
  md: 'h-[72px] w-[72px] sm:h-[84px] sm:w-[84px] lg:h-[86px] lg:w-[86px]',
  lg: 'h-[76px] w-[76px] sm:h-[88px] sm:w-[88px] lg:h-[92px] lg:w-[92px]',
};

export const DESKTOP_STAGGER_CLASSES: Record<number, string> = {
  0: 'lg:mt-0',
  6: 'lg:mt-2',
  8: 'lg:mt-3',
  12: 'lg:mt-4',
  18: 'lg:mt-6',
  26: 'lg:mt-8',
  28: 'lg:mt-9',
  32: 'lg:mt-10',
};

export const AMBIENT_FISH_LANES: AmbientFishLane[] = [
  {
    id: 'lane-certificates-school',
    zone: 'certificates',
    topPercent: '5%',
    depthIndex: 0,
    delaySec: -10,
    tint: '#9beeff',
    members: [
      { id: 'c1', offsetX: 0, offsetY: 0, scale: 1.15, opacity: 0.26 },
      { id: 'c2', offsetX: -54, offsetY: -20, scale: 0.82, opacity: 0.2 },
      { id: 'c3', offsetX: -82, offsetY: 18, scale: 0.68, opacity: 0.17 },
    ],
  },
  {
    id: 'lane-twilight-glider',
    zone: 'certificates',
    topPercent: '24%',
    depthIndex: 1,
    delaySec: -18,
    tint: '#7ee6f7',
    members: [
      { id: 't1', offsetX: 0, offsetY: 0, scale: 1.22, opacity: 0.22 },
      { id: 't2', offsetX: -60, offsetY: 22, scale: 0.76, opacity: 0.17 },
    ],
  },
  {
    id: 'lane-journey-pair',
    zone: 'journey',
    topPercent: '50%',
    depthIndex: 2,
    delaySec: -12,
    tint: '#66d9f5',
    members: [
      { id: 'j1', offsetX: 0, offsetY: 0, scale: 1.3, opacity: 0.22 },
      { id: 'j2', offsetX: -66, offsetY: -18, scale: 0.88, opacity: 0.18 },
      { id: 'j3', offsetX: -110, offsetY: 14, scale: 0.66, opacity: 0.14 },
    ],
  },
  {
    id: 'lane-gallery-deep',
    zone: 'gallery',
    topPercent: '78%',
    depthIndex: 3,
    delaySec: -21,
    tint: '#5ae8fa',
    members: [
      { id: 'g1', offsetX: 0, offsetY: 0, scale: 1.16, opacity: 0.21 },
      { id: 'g2', offsetX: -56, offsetY: 16, scale: 0.78, opacity: 0.16 },
    ],
  },
];

export const ABYSS_PARTICLES: AbyssParticle[] = [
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

export const ABYSS_ORBS: AbyssOrb[] = [
  {
    id: 'orb-1',
    left: '6%',
    top: '10%',
    size: 280,
    color: 'rgba(20, 210, 232, 0.07)',
    duration: '11s',
    delay: '0s',
  },
  {
    id: 'orb-2',
    left: '72%',
    top: '14%',
    size: 360,
    color: 'rgba(42, 236, 248, 0.06)',
    duration: '13s',
    delay: '2.2s',
  },
  {
    id: 'orb-3',
    left: '42%',
    top: '52%',
    size: 320,
    color: 'rgba(14, 184, 212, 0.05)',
    duration: '10s',
    delay: '4.0s',
  },
  {
    id: 'orb-4',
    left: '84%',
    top: '68%',
    size: 260,
    color: 'rgba(56, 232, 245, 0.06)',
    duration: '12s',
    delay: '1.3s',
  },
  {
    id: 'orb-5',
    left: '18%',
    top: '72%',
    size: 220,
    color: 'rgba(22, 168, 208, 0.05)',
    duration: '9.5s',
    delay: '3.1s',
  },
];
