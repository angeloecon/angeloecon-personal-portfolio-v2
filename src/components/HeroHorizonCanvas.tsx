'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CELESTIAL_SPIN_DURATION_SEC } from '@/constants/celestialArtwork';
import {
  CARTOON_MOON_FRAGMENT_SHADER,
  CARTOON_SUN_FRAGMENT_SHADER,
  CELESTIAL_SPHERE_VERTEX_SHADER,
  HORIZON_WATER_WIDTH,
  MOON_GLOW_STOPS,
  NIGHT_SKY_FRAGMENT_SHADER,
  NIGHT_SKY_VERTEX_SHADER,
  SUN_GLOW_STOPS,
  WATER_FRAGMENT_SHADER,
  WATER_VERTEX_SHADER,
} from '@/constants/horizonShaders';
import type { HeroHorizonCanvasProps } from '@/types/GlobalTypes';
import {
  createCartoonMoonTexture,
  createCartoonSunTexture,
} from '@/utils/celestialTextures';
import {
  computePlanetarySpinStep,
  computeSkyParallax,
} from '@/utils/oceanEffects';
import {
  createRadialGlowTexture,
  detectSoftwareWebGL,
  getCelestialLayout,
} from '@/utils/webglHorizon';

export function HeroHorizonCanvas({ theme, onReady }: HeroHorizonCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetNightRef = useRef(theme === 'dark' ? 1 : 0);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    targetNightRef.current = theme === 'dark' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let hasNotifiedReady = false;
    const notifyReady = () => {
      if (hasNotifiedReady) return;
      hasNotifiedReady = true;
      onReadyRef.current?.();
    };

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      notifyReady();
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute(
      'aria-label',
      'Atmospheric ocean horizon with distant glowing sun or moon and animated water reflections',
    );
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(0, 1.35, 11.5);
    camera.lookAt(0, 0.7, 0);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const sunTexture = createCartoonSunTexture(maxAniso);
    const moonTexture = createCartoonMoonTexture(maxAniso);
    const sunGlowTex = createRadialGlowTexture(SUN_GLOW_STOPS);
    const moonGlowTex = createRadialGlowTexture(MOON_GLOW_STOPS);

    const sunGroup = new THREE.Group();
    scene.add(sunGroup);

    const sunHaloGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const sunHaloMat = new THREE.MeshBasicMaterial({
      map: sunGlowTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const sunHalo = new THREE.Mesh(sunHaloGeo, sunHaloMat);
    sunHalo.position.z = -1.05;
    sunHalo.renderOrder = 1;
    sunGroup.add(sunHalo);

    const sunCoreGeo = new THREE.SphereGeometry(1.04, 48, 36);
    const sunCoreUniforms = {
      uMap: { value: sunTexture },
      uOpacity: { value: 1 - targetNightRef.current },
    };
    const sunCoreMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.FrontSide,
      uniforms: sunCoreUniforms,
      vertexShader: CELESTIAL_SPHERE_VERTEX_SHADER,
      fragmentShader: CARTOON_SUN_FRAGMENT_SHADER,
    });
    const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
    sunCore.rotation.set(0, 0.25, -0.03);
    sunCore.renderOrder = 2;
    sunGroup.add(sunCore);

    const moonGroup = new THREE.Group();
    scene.add(moonGroup);

    const moonHaloGeo = new THREE.PlaneGeometry(6.8, 6.8);
    const moonHaloMat = new THREE.MeshBasicMaterial({
      map: moonGlowTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const moonHalo = new THREE.Mesh(moonHaloGeo, moonHaloMat);
    moonHalo.position.z = -1.05;
    moonHalo.renderOrder = 1;
    moonGroup.add(moonHalo);

    const moonCoreGeo = new THREE.SphereGeometry(0.96, 48, 36);
    const moonCoreUniforms = {
      uMap: { value: moonTexture },
      uOpacity: { value: targetNightRef.current },
    };
    const moonCoreMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.FrontSide,
      uniforms: moonCoreUniforms,
      vertexShader: CELESTIAL_SPHERE_VERTEX_SHADER,
      fragmentShader: CARTOON_MOON_FRAGMENT_SHADER,
    });
    const moonCore = new THREE.Mesh(moonCoreGeo, moonCoreMat);
    moonCore.rotation.set(0, -0.45, 0.04);
    moonCore.renderOrder = 2;
    moonGroup.add(moonCore);

    const nightSkyUniforms = {
      uTime: { value: 0 },
      uNight: { value: targetNightRef.current },
      uResolution: { value: new THREE.Vector2(width, height) },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const nightSkyGeo = new THREE.PlaneGeometry(2, 2);
    const nightSkyMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: nightSkyUniforms,
      vertexShader: NIGHT_SKY_VERTEX_SHADER,
      fragmentShader: NIGHT_SKY_FRAGMENT_SHADER,
    });
    const nightSkyMesh = new THREE.Mesh(nightSkyGeo, nightSkyMat);
    nightSkyMesh.frustumCulled = false;
    nightSkyMesh.renderOrder = 0;
    scene.add(nightSkyMesh);

    const shimmerUniforms = {
      uTime: { value: 0 },
      uNight: { value: targetNightRef.current },
      uSunX: { value: 0.5 + 4.25 / HORIZON_WATER_WIDTH },
    };

    const waterGeo = new THREE.PlaneGeometry(HORIZON_WATER_WIDTH, 18, 48, 24);
    waterGeo.rotateX(-Math.PI / 2);

    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: shimmerUniforms,
      vertexShader: WATER_VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.set(0, -1.35, -2.5);
    waterMesh.renderOrder = 3;
    scene.add(waterMesh);

    let lastWidth = width;
    let lastHeight = height;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 280);
        const h = Math.max(Math.floor(entry.contentRect.height), 280);
        if (w === lastWidth && h === lastHeight) continue;
        lastWidth = w;
        lastHeight = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        nightSkyUniforms.uResolution.value.set(w, h);
        renderer.render(scene, camera);
      notifyReady();
      }
    });
    resizeObserver.observe(container);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmoothed = { x: 0, y: 0 };
    let hasMovedPointer = false;

    const handlePointerMove = (event: PointerEvent) => {
      if (isTouchDevice || event.pointerType === 'touch') return;
      hasMovedPointer = true;
      const next = computeSkyParallax(
        event.clientX,
        event.clientY,
        window.innerWidth,
        window.innerHeight,
        false,
        0,
      );
      pointerTarget.x = next.x;
      pointerTarget.y = next.y;
    };

    if (!isTouchDevice) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    let sunRotY = sunCore.rotation.y;
    let moonRotY = moonCore.rotation.y;
    let lastTimestamp = performance.now();
    let elapsed = 0;
    let currentNight = targetNightRef.current;
    let frameId = 0;
    let disposed = false;
    let isVisible = true;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 110);
      }
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      if (!prefersReducedMotion) {
        elapsed += delta;
        sunRotY = computePlanetarySpinStep(sunRotY, delta, CELESTIAL_SPIN_DURATION_SEC);
        moonRotY = computePlanetarySpinStep(moonRotY, delta, CELESTIAL_SPIN_DURATION_SEC);
        sunCore.rotation.y = sunRotY;
        moonCore.rotation.y = moonRotY;
      }

      currentNight = THREE.MathUtils.damp(
        currentNight,
        targetNightRef.current,
        prefersReducedMotion ? 20 : 3.8,
        delta || 0.016,
      );

      if (!prefersReducedMotion) {
        if (isTouchDevice || !hasMovedPointer) {
          const drift = computeSkyParallax(0, 0, window.innerWidth, window.innerHeight, true, elapsed);
          pointerTarget.x = drift.x;
          pointerTarget.y = drift.y;
        }
        pointerSmoothed.x = THREE.MathUtils.damp(pointerSmoothed.x, pointerTarget.x, 3.2, delta || 0.016);
        pointerSmoothed.y = THREE.MathUtils.damp(pointerSmoothed.y, pointerTarget.y, 3.2, delta || 0.016);
      }

      const px = pointerSmoothed.x;
      const py = pointerSmoothed.y;

      camera.position.x = px * 0.32;
      camera.position.y = 1.35 + py * 0.16;
      camera.lookAt(px * 0.14, 0.7 + py * 0.08, 0);

      const { anchorX, sunY, moonY, scale } = getCelestialLayout(container.clientWidth);
      const dayAlpha = THREE.MathUtils.clamp(1 - currentNight * 1.15, 0, 1);
      const nightAlpha = THREE.MathUtils.clamp((currentNight - 0.05) * 1.15, 0, 1);

      const parallaxAnchorX = anchorX + px * 0.72;
      const parallaxOffsetY = py * 0.36;

      sunGroup.position.set(
        parallaxAnchorX,
        THREE.MathUtils.lerp(sunY, -0.45, currentNight) + parallaxOffsetY,
        -11.5,
      );
      sunGroup.scale.setScalar(scale);
      sunCoreUniforms.uOpacity.value = dayAlpha;
      sunCore.visible = dayAlpha > 0.005;
      sunHaloMat.opacity = dayAlpha * (0.86 + Math.sin(elapsed * 1.2) * 0.08);
      const sunPulse = 1 + Math.sin(elapsed * 0.9) * 0.035;
      sunHalo.scale.set(sunPulse, sunPulse, 1);

      moonGroup.position.set(
        parallaxAnchorX,
        THREE.MathUtils.lerp(-0.55, moonY, currentNight) + parallaxOffsetY,
        -11.5,
      );
      moonGroup.scale.setScalar(scale);
      moonCoreUniforms.uOpacity.value = nightAlpha;
      moonCore.visible = nightAlpha > 0.005;
      moonHaloMat.opacity = nightAlpha * (0.82 + Math.cos(elapsed * 1.0) * 0.07);

      nightSkyUniforms.uTime.value = elapsed;
      nightSkyUniforms.uNight.value = currentNight;
      nightSkyUniforms.uMouse.value.set(px, py);

      shimmerUniforms.uTime.value = elapsed;
      shimmerUniforms.uNight.value = currentNight;
      shimmerUniforms.uSunX.value = 0.5 + parallaxAnchorX / HORIZON_WATER_WIDTH;

      renderer.render(scene, camera);
      notifyReady();
      scheduleNext();
    };

    function scheduleNext() {
      if (disposed || !isVisible) return;
      if (prefersReducedMotion && Math.abs(currentNight - targetNightRef.current) < 0.005) {
        frameId = window.setTimeout(tick, 180);
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextVisible = entry.isIntersecting;
        if (nextVisible && !isVisible && !disposed) {
          isVisible = true;
          lastTimestamp = performance.now();
          scheduleNext();
        } else if (!nextVisible) {
          isVisible = false;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { rootMargin: '200px 0px' },
    );
    intersectionObserver.observe(container);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      if (!isTouchDevice) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      sunCoreGeo.dispose();
      sunCoreMat.dispose();
      sunHaloGeo.dispose();
      sunHaloMat.dispose();
      moonCoreGeo.dispose();
      moonCoreMat.dispose();
      moonHaloGeo.dispose();
      moonHaloMat.dispose();
      nightSkyGeo.dispose();
      nightSkyMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      sunTexture.dispose();
      moonTexture.dispose();
      sunGlowTex.dispose();
      moonGlowTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      data-testid="hero-horizon-canvas"
      data-celestial={theme === 'dark' ? 'moon' : 'sun'}
      data-sky-mode={theme === 'dark' ? 'aurora-night' : 'clear-day'}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div ref={mountRef} className="h-full w-full" />
    </div>
  );
}
