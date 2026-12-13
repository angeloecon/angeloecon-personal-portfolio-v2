import type {
  ActiveBubble,
  AmbientFishLaneSpec,
  AnglerFishRevealState,
  BurstBubbleParticle,
  SkyParallaxTarget,
  SunkenShipParallaxOffset,
} from '@/types/GlobalTypes';
import { clamp } from './math';

export function computeBubbleTravel(speedFactor: number): number {
  const normalized = clamp((speedFactor - 0.8) / 0.65, 0, 1);
  return -Math.round(260 + normalized * 240);
}

export function computePreloaderWaveOffset(rawPercent: number): number {
  const pct = clamp(rawPercent, 0, 100);
  return Number((100 - pct).toFixed(2));
}

export function computeSkyParallax(
  pointerX: number,
  pointerY: number,
  viewportWidth: number,
  viewportHeight: number,
  isTouchDevice: boolean,
  elapsedSec: number,
): SkyParallaxTarget {
  if (isTouchDevice) {
    return {
      x: Number((Math.sin(elapsedSec * 0.38) * 0.42).toFixed(3)),
      y: Number((Math.cos(elapsedSec * 0.27) * 0.28).toFixed(3)),
    };
  }
  const safeW = Math.max(viewportWidth, 1);
  const safeH = Math.max(viewportHeight, 1);
  const nx = clamp((pointerX / safeW) * 2 - 1, -1, 1);
  const ny = clamp(-((pointerY / safeH) * 2 - 1), -1, 1);
  return {
    x: Number(nx.toFixed(3)),
    y: Number(ny.toFixed(3)),
  };
}

export function computeAmbientFishLaneSpec(depthIndex: number): AmbientFishLaneSpec {
  const clampedIdx = clamp(Math.floor(depthIndex), 0, 5);
  const durationSec = 24 + clampedIdx * 6;
  const scrollBoostPx = 110 + clampedIdx * 38;
  return { durationSec, scrollBoostPx };
}

export function computePlanetarySpinStep(
  currentRotationY: number,
  deltaSec: number,
  cycleDurationSec = 150,
): number {
  const safeDuration = Math.max(cycleDurationSec, 1);
  const safeDelta = Math.max(deltaSec, 0);
  const twoPi = Math.PI * 2;
  const next = currentRotationY + (twoPi / safeDuration) * safeDelta;
  return ((next % twoPi) + twoPi) % twoPi;
}

export function createRandomBubbleBurst(
  count: number,
  sectionWidth: number,
  sectionHeight: number,
  rng: () => number = Math.random,
): BurstBubbleParticle[] {
  const safeCount = clamp(Math.floor(count), 1, 200);
  const width = Math.max(sectionWidth, 320);
  const height = Math.max(sectionHeight, 480);

  const plumeCount = 6;
  const plumes: number[] = [];
  for (let p = 0; p < plumeCount; p += 1) {
    plumes.push(width * (0.04 + rng() * 0.92));
  }

  const particles: BurstBubbleParticle[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const tierRoll = rng();
    let diameterPx: number;
    let velocityY: number;
    let depthTier: BurstBubbleParticle['depthTier'];

    if (tierRoll < 0.65) {
      diameterPx = 3 + rng() * 7;
      velocityY = 210 + rng() * 170;
      depthTier = rng() < 0.35 ? 'bg' : 'mid';
    } else if (tierRoll < 0.9) {
      diameterPx = 12 + rng() * 12;
      velocityY = 330 + rng() * 210;
      depthTier = rng() < 0.18 ? 'bg' : 'mid';
    } else {
      diameterPx = 26 + rng() * 12;
      velocityY = 450 + rng() * 230;
      depthTier = rng() < 0.45 ? 'fg' : 'mid';
    }

    const radius = Number((diameterPx / 2).toFixed(2));

    let x: number;
    if (rng() < 0.52) {
      const center = plumes[Math.floor(rng() * plumeCount)];
      const spread = (rng() + rng() - 1) * (width * 0.11);
      x = clamp(center + spread, radius + 2, width - radius - 2);
    } else {
      x = clamp(rng() * width, radius + 2, width - radius - 2);
    }

    const delaySec = Number((Math.pow(rng(), 1.35) * 1.4).toFixed(3));
    const startY = height + radius + rng() * 110;
    const swayAmp = Number((6 + rng() * 26).toFixed(1));
    const swayFreq = Number((1.6 + rng() * 3.2).toFixed(2));
    const swayPhase = Number((rng() * Math.PI * 2).toFixed(3));
    const opacity = Number((0.15 + rng() * 0.5).toFixed(2));

    particles.push({
      x: Number(x.toFixed(1)),
      startY: Number(startY.toFixed(1)),
      radius,
      velocityY: Math.round(velocityY),
      delaySec,
      swayAmp,
      swayFreq,
      swayPhase,
      opacity,
      depthTier,
    });
  }

  return particles;
}

export function drawBubbleParticle(
  ctx: CanvasRenderingContext2D,
  bubble: ActiveBubble,
  renderX: number,
  renderY: number,
  alpha: number,
): void {
  const r = bubble.radius;
  if (alpha <= 0.005) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (bubble.depthTier === 'fg') {
    const softGrad = ctx.createRadialGradient(renderX, renderY, r * 0.25, renderX, renderY, r * 1.24);
    softGrad.addColorStop(0, 'rgba(215, 250, 255, 0.06)');
    softGrad.addColorStop(0.68, 'rgba(140, 236, 252, 0.16)');
    softGrad.addColorStop(0.86, 'rgba(215, 250, 255, 0.42)');
    softGrad.addColorStop(1, 'rgba(215, 250, 255, 0)');
    ctx.fillStyle = softGrad;
    ctx.beginPath();
    ctx.arc(renderX, renderY, r * 1.24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const grad = ctx.createRadialGradient(
      renderX - r * 0.32,
      renderY - r * 0.32,
      r * 0.08,
      renderX,
      renderY,
      r,
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.46)');
    grad.addColorStop(0.45, 'rgba(176, 244, 255, 0.14)');
    grad.addColorStop(0.82, 'rgba(56, 200, 235, 0.08)');
    grad.addColorStop(1, 'rgba(214, 250, 255, 0.44)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(renderX, renderY, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle =
      bubble.depthTier === 'bg' ? 'rgba(196, 246, 255, 0.28)' : 'rgba(218, 250, 255, 0.56)';
    ctx.lineWidth = r < 4 ? 0.75 : 1.05;
    ctx.stroke();
  }

  if (r >= 3.5) {
    ctx.fillStyle =
      bubble.depthTier === 'bg' ? 'rgba(255, 255, 255, 0.42)' : 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(
      renderX - r * 0.33,
      renderY - r * 0.33,
      r * 0.24,
      r * 0.13,
      -Math.PI / 4,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.restore();
}

export function computeAnglerFishRevealState(
  isHoveredOrFocused: boolean,
  isTouchRevealed: boolean,
): AnglerFishRevealState {
  const isRevealed = Boolean(isHoveredOrFocused || isTouchRevealed);
  if (isRevealed) {
    return {
      isRevealed: true,
      bodyOpacity: 0.86,
      lampScale: 1.55,
      lampGlowOpacity: 1,
      castLightOpacity: 0.92,
      tiltDeg: -2.4,
    };
  }
  return {
    isRevealed: false,
    bodyOpacity: 0.055,
    lampScale: 1,
    lampGlowOpacity: 0.74,
    castLightOpacity: 0.08,
    tiltDeg: 0,
  };
}

export function computeSunkenShipParallax(
  pointerNormX: number,
  pointerNormY: number,
  sectionScrollRatio: number,
): SunkenShipParallaxOffset {
  const px = clamp(pointerNormX, -1, 1);
  const py = clamp(pointerNormY, -1, 1);
  const scroll = clamp(sectionScrollRatio, 0, 1);

  return {
    cameraX: Number((px * 0.68 + (scroll - 0.5) * 0.45).toFixed(4)),
    cameraY: Number((py * 0.28 + (0.5 - scroll) * 0.65).toFixed(4)),
    yawOffset: Number((px * 0.045).toFixed(4)),
  };
}
