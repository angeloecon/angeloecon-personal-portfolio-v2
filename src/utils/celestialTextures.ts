import * as THREE from 'three';
import {
  CELESTIAL_TEX_HEIGHT,
  CELESTIAL_TEX_WIDTH,
  MOON_CRATER_PALETTES,
  MOON_CRATERS,
  MOON_SPARKLES,
  SUN_TEXTURE_SEED,
} from '@/constants/celestialArtwork';
import type { MoonCraterSpec, MoonSparkleSpec } from '@/types/GlobalTypes';
import { computeEquirectangularXScale } from './math';

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWrappedCartoonCrater(
  ctx: CanvasRenderingContext2D,
  spec: MoonCraterSpec,
  width: number,
  height: number,
): void {
  const cx = spec.u * width;
  const cy = spec.v * height;
  const xScale = computeEquirectangularXScale(spec.v);
  const r = spec.radius;
  const fillPalette = MOON_CRATER_PALETTES[spec.tone];

  for (const offsetX of [-width, 0, width]) {
    const drawX = cx + offsetX;
    if (drawX + r * xScale < -4 || drawX - r * xScale > width + 4) continue;

    ctx.save();
    ctx.translate(drawX, cy);
    ctx.scale(xScale, 1);

    ctx.beginPath();
    ctx.arc(r * 0.06, r * 0.06, r * 1.03, 0, Math.PI * 2);
    ctx.fillStyle = fillPalette.rim;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillPalette.shadow;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.beginPath();
    ctx.arc(r * 0.17, r * 0.14, r * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = fillPalette.body;
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}

function drawWrappedSparkle(
  ctx: CanvasRenderingContext2D,
  spec: MoonSparkleSpec,
  width: number,
  height: number,
): void {
  const cx = spec.u * width;
  const cy = spec.v * height;
  const xScale = computeEquirectangularXScale(spec.v);
  const s = spec.size;
  const pinch = s * 0.24;

  for (const offsetX of [-width, 0, width]) {
    const drawX = cx + offsetX;
    if (drawX + s * xScale < -4 || drawX - s * xScale > width + 4) continue;

    ctx.save();
    ctx.translate(drawX, cy);
    ctx.scale(xScale, 1);
    ctx.globalAlpha = spec.opacity ?? 0.98;

    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(pinch * 0.45, -pinch * 0.45, s, 0);
    ctx.quadraticCurveTo(pinch * 0.45, pinch * 0.45, 0, s);
    ctx.quadraticCurveTo(-pinch * 0.45, pinch * 0.45, -s, 0);
    ctx.quadraticCurveTo(-pinch * 0.45, -pinch * 0.45, 0, -s);
    ctx.closePath();

    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  }
}

function drawWaveBand(
  ctx: CanvasRenderingContext2D,
  color: string,
  baseY: number,
  amp1: number,
  phase1: number,
  amp2: number,
  phase2: number,
  amp3: number,
  phase3: number,
): void {
  ctx.beginPath();
  ctx.moveTo(0, CELESTIAL_TEX_HEIGHT);
  const steps = 160;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = u * CELESTIAL_TEX_WIDTH;
    const angle = u * Math.PI * 2;
    const y =
      baseY +
      Math.sin(angle * 2 + phase1) * amp1 +
      Math.cos(angle * 3 + phase2) * amp2 +
      Math.sin(angle * 4 + phase3) * amp3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(CELESTIAL_TEX_WIDTH, CELESTIAL_TEX_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function createCartoonMoonTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CELESTIAL_TEX_WIDTH;
  canvas.height = CELESTIAL_TEX_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#F6F4F2';
    ctx.fillRect(0, 0, CELESTIAL_TEX_WIDTH, CELESTIAL_TEX_HEIGHT);

    drawWaveBand(ctx, '#E6E4E2', CELESTIAL_TEX_HEIGHT * 0.48, 72, 0.35, 34, 1.4, 14, 0.9);
    drawWaveBand(ctx, '#D9D7D5', CELESTIAL_TEX_HEIGHT * 0.64, 54, -0.85, 24, 2.2, 10, 0.2);
    drawWaveBand(ctx, '#CECCCA', CELESTIAL_TEX_HEIGHT * 0.79, 30, 1.15, 14, -0.5, 6, 1.7);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i <= 120; i += 1) {
      const u = i / 120;
      const angle = u * Math.PI * 2;
      const y =
        CELESTIAL_TEX_HEIGHT * 0.24 +
        Math.sin(angle * 2 - 0.5) * 32 +
        Math.cos(angle * 3 + 0.9) * 14;
      ctx.lineTo(u * CELESTIAL_TEX_WIDTH, y);
    }
    ctx.lineTo(CELESTIAL_TEX_WIDTH, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(252, 250, 248, 0.72)';
    ctx.fill();
    ctx.restore();

    for (const crater of MOON_CRATERS) {
      drawWrappedCartoonCrater(ctx, crater, CELESTIAL_TEX_WIDTH, CELESTIAL_TEX_HEIGHT);
    }

    for (const sparkle of MOON_SPARKLES) {
      drawWrappedSparkle(ctx, sparkle, CELESTIAL_TEX_WIDTH, CELESTIAL_TEX_HEIGHT);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}

export function createCartoonSunTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CELESTIAL_TEX_WIDTH;
  canvas.height = CELESTIAL_TEX_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const baseGrad = ctx.createLinearGradient(0, 0, 0, CELESTIAL_TEX_HEIGHT);
    baseGrad.addColorStop(0, '#FFF1A0');
    baseGrad.addColorStop(0.28, '#FFE67B');
    baseGrad.addColorStop(0.58, '#FFDA64');
    baseGrad.addColorStop(0.84, '#FFD054');
    baseGrad.addColorStop(1, '#FFEC90');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, CELESTIAL_TEX_WIDTH, CELESTIAL_TEX_HEIGHT);

    const rng = createSeededRng(SUN_TEXTURE_SEED);

    const drawWrappedBrushWash = (
      u: number,
      v: number,
      radius: number,
      innerColor: string,
      outerColor: string,
    ) => {
      const cx = u * CELESTIAL_TEX_WIDTH;
      const cy = v * CELESTIAL_TEX_HEIGHT;
      const xScale = computeEquirectangularXScale(v);

      for (const offsetX of [-CELESTIAL_TEX_WIDTH, 0, CELESTIAL_TEX_WIDTH]) {
        const drawX = cx + offsetX;
        if (drawX + radius * xScale < -8 || drawX - radius * xScale > CELESTIAL_TEX_WIDTH + 8) {
          continue;
        }

        ctx.save();
        ctx.translate(drawX, cy);
        ctx.scale(xScale, 1);
        const grad = ctx.createRadialGradient(0, 0, radius * 0.08, 0, 0, radius);
        grad.addColorStop(0, innerColor);
        grad.addColorStop(0.55, outerColor);
        grad.addColorStop(1, 'rgba(255, 224, 118, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    for (let i = 0; i < 42; i += 1) {
      const u = rng();
      const v = 0.14 + rng() * 0.72;
      const radius = 58 + rng() * 78;
      if (rng() < 0.54) {
        drawWrappedBrushWash(
          u,
          v,
          radius,
          'rgba(255, 196, 76, 0.22)',
          'rgba(255, 208, 96, 0.08)',
        );
      } else {
        drawWrappedBrushWash(
          u,
          v,
          radius,
          'rgba(255, 249, 188, 0.28)',
          'rgba(255, 240, 152, 0.09)',
        );
      }
    }

    for (let i = 0; i < 180; i += 1) {
      const u = rng();
      const v = 0.1 + rng() * 0.8;
      const radius = 14 + rng() * 28;
      const roll = rng();
      if (roll < 0.5) {
        drawWrappedBrushWash(
          u,
          v,
          radius,
          'rgba(254, 186, 62, 0.18)',
          'rgba(255, 202, 88, 0.05)',
        );
      } else if (roll < 0.84) {
        drawWrappedBrushWash(
          u,
          v,
          radius,
          'rgba(255, 246, 172, 0.24)',
          'rgba(255, 236, 138, 0.06)',
        );
      } else {
        drawWrappedBrushWash(
          u,
          v,
          radius * 0.8,
          'rgba(252, 174, 48, 0.14)',
          'rgba(255, 198, 82, 0.04)',
        );
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
