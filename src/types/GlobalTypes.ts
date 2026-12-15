import type { MouseEvent } from 'react';

export type ThemeMode = 'light' | 'dark';

export type OceanZoneKey = 'surface' | 'twilight' | 'midnight' | 'abyss';

export interface OceanZoneState {
  zone: OceanZoneKey;
  zoneLabel: string;
  isLightSurface: boolean;
}

export interface BrandRectMetrics {
  left: number;
  top: number;
  fontSize: number;
}

export type HeroBrandDockPhase = 'hero' | 'morphing' | 'docked';

export interface HeroBrandMorphState {
  phase: HeroBrandDockPhase;
  progress: number;
  x: number;
  y: number;
  scale: number;
}

export interface DepthMetrics {
  progress: number;
  depthMeters: number;
  zone: OceanZoneKey;
  zoneLabel: string;
  isLightSurface: boolean;
}

export interface SectionAnchoredDepth extends DepthMetrics {
  railProgress: number;
  activeSectionId: string;
}

export interface FishPose {
  x: number;
  y: number;
  tiltDeg: number;
  facing: 1 | -1;
  tailDurationSec: number;
  bioluminescence: number;
}

export interface CursorDepthProfile {
  mode: 'surface' | 'transition' | 'flashlight';
  flashlightIntensity: number;
  spotlightRadiusPx: number;
  ringOpacity: number;
}

export interface SkyParallaxTarget {
  x: number;
  y: number;
}

export interface CelestialLayout {
  anchorX: number;
  sunY: number;
  moonY: number;
  scale: number;
}

export interface MoonCraterSpec {
  u: number;
  v: number;
  radius: number;
  tone: 'light' | 'mid' | 'deep';
}

export interface MoonSparkleSpec {
  u: number;
  v: number;
  size: number;
  opacity?: number;
}

export interface AmbientFishLaneSpec {
  durationSec: number;
  scrollBoostPx: number;
}

export interface BurstBubbleParticle {
  x: number;
  startY: number;
  radius: number;
  velocityY: number;
  delaySec: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  opacity: number;
  depthTier: 'bg' | 'mid' | 'fg';
}

export interface ActiveBubble extends BurstBubbleParticle {
  y: number;
  ageSec: number;
  done: boolean;
}

export type TechIconKey =
  | 'typescript'
  | 'javascript'
  | 'sql'
  | 'java'
  | 'expressjs'
  | 'nextjs'
  | 'postman'
  | 'tailwind'
  | 'firebase'
  | 'figma'
  | 'css'
  | 'git'
  | 'dbeaver';

export interface TechBubbleItem {
  id: TechIconKey;
  name: string;
  size: 'sm' | 'md' | 'lg';
  floatAmp: number;
  floatDuration: number;
  floatDelay: number;
  desktopOffsetY: number;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface PortfolioProfile {
  name: string;
  role: string;
  heroIntro: string;
  location: string;
  email: string;
  socials: SocialLink[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  summary: string;
  accentHex: string;
  imageUrl?: string;
}

export interface JourneyMilestone {
  id: string;
  date: string;
  depthTag: string;
  company: string;
  location: string;
  description: string;
  keylearnings: string[];
}

export type GalleryCategory = 'All' | 'Educational Trip' | 'Journal';

export interface GalleryItem {
  id: string;
  imageUrl: string;
  imageAlt: string;
}

export interface GalleryAlbum {
  name: string;
  thumbnailUrl: string;
  category: Exclude<GalleryCategory, 'All'>;
  items: GalleryItem[];
}

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export interface ContactFormValidation {
  isValid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export interface ContactRequestBody {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown;
}

export interface DepthGaugeStop {
  id: string;
  href: string;
  depthMeters: number;
  depthLabel: string;
  shortDepthLabel: string;
  label: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface WaterRipple {
  id: number;
  x: number;
  y: number;
  isDeep: boolean;
}

export interface AmbientFishMember {
  id: string;
  offsetX: number;
  offsetY: number;
  scale: number;
  opacity: number;
}

export interface AmbientFishLane {
  id: string;
  zone: 'certificates' | 'journey' | 'gallery';
  topPercent: string;
  depthIndex: number;
  delaySec: number;
  tint: string;
  members: AmbientFishMember[];
}

export interface AbyssParticle {
  id: string;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  glow: boolean;
}

export interface AbyssOrb {
  id: string;
  left: string;
  top: string;
  size: number;
  color: string;
  duration: string;
  delay: string;
}

export interface AnglerFishRevealState {
  isRevealed: boolean;
  bodyOpacity: number;
  lampScale: number;
  lampGlowOpacity: number;
  castLightOpacity: number;
  tiltDeg: number;
}

export interface SunkenShipParallaxOffset {
  cameraX: number;
  cameraY: number;
  yawOffset: number;
}

export interface WreckRibSpec {
  x: number;
  y: number;
  z: number;
  rz: number;
  s: number;
}

export interface NavbarProps {
  isLightSurface: boolean;
  theme: ThemeMode;
  activeSectionId: string;
  isBrandDocked: boolean;
  onToggleTheme: () => void;
  onNavigate: (targetSelector: string) => void;
  onMobileMenuOpenChange: (isOpen: boolean) => void;
}

export interface DepthGaugeRailProps {
  isSunlitSurface: boolean;
  activeSectionId: string;
  onNavigateClick: (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    href: string,
  ) => void;
}

export interface MobileNavOverlayProps {
  isVisible: boolean;
  theme: ThemeMode;
  activeSectionId: string;
  onToggleTheme: () => void;
  onClose: () => void;
  onNavigateClick: (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    href: string,
  ) => void;
}

export interface ThemePillToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export interface HeroSectionProps {
  theme: ThemeMode;
  onNavigate: (targetSelector: string) => void;
  onSceneReady?: () => void;
}

export interface HeroHorizonCanvasProps {
  theme: ThemeMode;
  onReady?: () => void;
}

export interface TechIconProps {
  icon: TechIconKey;
  className?: string;
}

export interface TechBubbleBurstCanvasProps {
  autoTrigger?: boolean;
  className?: string;
  testId?: string;
}

export interface OceanPreloaderProps {
  progress: number;
  isReady: boolean;
  onRevealStart?: () => void;
  onComplete: () => void;
}

export interface DepthCursorOverlayProps {
  isLightSurface: boolean;
  theme: ThemeMode;
}

export interface CertificatesSectionProps {
  onModalOpenChange?: (isOpen: boolean) => void;
}

export interface CertificateArtworkProps {
  certificate: CertificateItem;
  detailed?: boolean;
}

export interface GallerySectionProps {
  onLayoutChange: () => void;
  onModalOpenChange?: (isOpen: boolean) => void;
}

export interface ContactFooterSectionProps {
  onNavigate: (targetSelector: string) => void;
}
