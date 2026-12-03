export { clamp } from './math';
export {
  computeCursorDepthProfile,
  computeDepthMetrics,
  computeFishPose,
} from './oceanDepth';
export {
  computeAmbientFishLaneSpec,
  computeBubbleTravel,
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
  DepthMetrics,
  FishPose,
  OceanZoneKey,
  SkyParallaxTarget,
} from '@/types/GlobalTypes';
