export { DEPTH_GAUGE_STOPS } from '@/constants/navigation';
export { clamp, computeEquirectangularXScale } from './math';
export {
  computeCursorDepthProfile,
  computeDepthMetrics,
  computeFishPose,
  computeMinorTickPercents,
  formatDepthMeters,
  resolveActiveDepthStop,
} from './oceanDepth';
export {
  computeAmbientFishLaneSpec,
  computeBubbleTravel,
  computePlanetarySpinStep,
  computePreloaderWaveOffset,
  computeSkyParallax,
  createRandomBubbleBurst,
  drawBubbleParticle,
} from './oceanEffects';
export { filterGalleryItems } from './gallery';
export { escapeHtml, sanitizeHeaderValue, validateContactForm } from './validation';
export type {
  AmbientFishLaneSpec,
  BurstBubbleParticle,
  ContactFormValidation,
  ContactFormValues,
  CursorDepthProfile,
  DepthGaugeStop,
  DepthMetrics,
  FishPose,
  OceanZoneKey,
  SkyParallaxTarget,
} from '@/types/GlobalTypes';
