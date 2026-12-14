export { DEPTH_GAUGE_STOPS } from '@/constants/navigation';
export { ANGLER_TOUCH_REVEAL_MS } from '@/constants/oceanVisuals';
export { clamp, computeEquirectangularXScale } from './math';
export {
  computeCursorDepthProfile,
  computeDepthMetrics,
  computeFishPose,
  computeMinorTickPercents,
  computeSectionAnchoredDepth,
  formatDepthMeters,
  resolveActiveDepthStop,
} from './oceanDepth';
export {
  computeAmbientFishLaneSpec,
  computeAnglerFishRevealState,
  computeBubbleTravel,
  computePlanetarySpinStep,
  computePreloaderWaveOffset,
  computeSkyParallax,
  computeSunkenShipParallax,
  createRandomBubbleBurst,
  drawBubbleParticle,
} from './oceanEffects';
export { filterGalleryItems } from './gallery';
export { escapeHtml, sanitizeHeaderValue, validateContactForm } from './validation';
export type {
  AmbientFishLaneSpec,
  AnglerFishRevealState,
  BurstBubbleParticle,
  ContactFormValidation,
  ContactFormValues,
  CursorDepthProfile,
  DepthGaugeStop,
  DepthMetrics,
  FishPose,
  OceanZoneKey,
  SectionAnchoredDepth,
  SkyParallaxTarget,
  SunkenShipParallaxOffset,
} from '@/types/GlobalTypes';
