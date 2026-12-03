import * as THREE from 'three';
import type { CelestialLayout } from '@/types/GlobalTypes';

export function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createRadialGlowTexture(stops: Array<[number, string]>): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMoonDiscTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = 128;
    const cy = 128;
    const radius = 112;

    const base = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    base.addColorStop(0, '#ffffff');
    base.addColorStop(0.74, '#f3f9ff');
    base.addColorStop(0.91, '#d8ebf8');
    base.addColorStop(0.97, 'rgba(210, 234, 250, 0.55)');
    base.addColorStop(1, 'rgba(210, 234, 250, 0)');
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
    ctx.clip();

    const maria: Array<[number, number, number, number]> = [
      [102, 100, 34, 0.08],
      [148, 114, 28, 0.065],
      [116, 152, 30, 0.06],
      [154, 154, 22, 0.055],
    ];
    maria.forEach(([mx, my, mr, alpha]) => {
      const grad = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
      grad.addColorStop(0, `rgba(118, 152, 182, ${alpha})`);
      grad.addColorStop(0.65, `rgba(118, 152, 182, ${alpha * 0.45})`);
      grad.addColorStop(1, 'rgba(118, 152, 182, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function getCelestialLayout(containerWidth: number): CelestialLayout {
  if (containerWidth < 768) {
    return { anchorX: 1.95, sunY: 5.55, moonY: 5.65, scale: 0.66 };
  }
  if (containerWidth < 1024) {
    return { anchorX: 3.15, sunY: 4.45, moonY: 4.55, scale: 0.84 };
  }
  return { anchorX: 4.25, sunY: 2.55, moonY: 2.7, scale: 1.0 };
}
