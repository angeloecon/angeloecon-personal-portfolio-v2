'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { computeSunkenShipParallax } from '@/utils/oceanEffects';
import { buildSunkenShipScene } from '@/utils/sunkenShipScene';
import { detectSoftwareWebGL } from '@/utils/webglHorizon';

export function AbyssSunkenShip3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const initialW = Math.max(container.clientWidth, 320);
    const initialH = Math.max(container.clientHeight, 320);

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialW, initialH, false);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, initialW / initialH, 0.1, 80);
    const baseCamPos = new THREE.Vector3(0.4, 1.55, 19.5);
    camera.position.copy(baseCamPos);
    camera.lookAt(-0.4, 0.55, 0);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const { wreckGroup, sails, baseWreckYaw } = buildSunkenShipScene(scene, track);

    let lastWidth = 0;
    let lastHeight = 0;

    const handleResize = () => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      if (w === lastWidth && h === lastHeight) return;
      lastWidth = w;
      lastHeight = h;
      camera.aspect = w / h;
      baseCamPos.z = w < 640 ? 25.5 : w < 1024 ? 22.0 : 19.5;
      baseCamPos.y = w < 640 ? 1.85 : 1.55;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const pointerTarget = { x: 0, y: 0 };
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      pointerTarget.x = (event.clientX / vw) * 2 - 1;
      pointerTarget.y = -((event.clientY / vh) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isVisible = true;
    let lastTimestamp = performance.now();
    let elapsedSec = 0;
    let frameId = 0;
    let disposed = false;

    const currentOffset = { x: 0, y: 0, yaw: 0 };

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
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 110);
      }
    }

    function scheduleNext() {
      if (disposed || !isVisible || prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;
      elapsedSec += delta;

      const rect = container.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 1);
      const scrollRatio = THREE.MathUtils.clamp((vh - rect.top) / (vh + rect.height), 0, 1);

      const targetParallax = computeSunkenShipParallax(
        prefersReducedMotion ? 0 : pointerTarget.x,
        prefersReducedMotion ? 0 : pointerTarget.y,
        scrollRatio,
      );

      currentOffset.x = THREE.MathUtils.damp(currentOffset.x, targetParallax.cameraX, 2.6, delta);
      currentOffset.y = THREE.MathUtils.damp(currentOffset.y, targetParallax.cameraY, 2.6, delta);
      currentOffset.yaw = THREE.MathUtils.damp(
        currentOffset.yaw,
        targetParallax.yawOffset,
        2.4,
        delta,
      );

      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsedSec * 0.28) * 0.14;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsedSec * 0.22) * 0.08;

      camera.position.set(
        baseCamPos.x + currentOffset.x + driftX,
        baseCamPos.y + currentOffset.y + driftY,
        baseCamPos.z,
      );
      camera.lookAt(-0.55, 0.5, -1.6);

      wreckGroup.rotation.y = baseWreckYaw + currentOffset.yaw;

      if (!prefersReducedMotion) {
        for (const sail of sails) {
          sail.mesh.rotation.x = sail.baseRx + Math.sin(elapsedSec * 0.75 + sail.phase) * 0.08;
          sail.mesh.rotation.z = sail.baseRz + Math.cos(elapsedSec * 0.55 + sail.phase) * 0.035;
        }
      }

      renderer.render(scene, camera);
      scheduleNext();
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextVisible = entry.isIntersecting;
        if (nextVisible && !isVisible && !disposed) {
          isVisible = true;
          lastTimestamp = performance.now();
          scheduleNext();
        } else {
          isVisible = nextVisible;
        }
      },
      { rootMargin: '260px 0px' },
    );
    intersectionObserver.observe(container);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="abyss-sunken-ship-3d"
      className="abyss-ship-mask pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[620px] sm:h-[760px] lg:h-[860px] overflow-hidden select-none"
    />
  );
}
