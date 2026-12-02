'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { computeSkyParallax } from '../utils/oceanMath';

interface HeroHorizonCanvasProps {
  theme: 'light' | 'dark';
}

/**
 * Lightweight Three.js Interactive Atmospheric Ocean Horizon:
 * - Interactive mouse-following parallax (with gentle ambient drift on touch/mobile devices).
 * - Light Mode: Clean daylight horizon with mouse-responsive distant glowing Sun & ocean reflection.
 * - Dark Mode: Flowing bioluminescent Aurora Borealis ribbons, parallax twinkling stars, and distant glowing Moon.
 * - Dynamic shimmering ocean surface reflections aligned beneath the moving Sun/Moon.
 */
export function HeroHorizonCanvas({ theme }: HeroHorizonCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetNightRef = useRef(theme === 'dark' ? 1 : 0);

  useEffect(() => {
    targetNightRef.current = theme === 'dark' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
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
    })();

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

    // Scene & Eye-Level Horizon Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(0, 1.35, 11.5);
    camera.lookAt(0, 0.7, 0);

    // Procedural radial glow texture (shared for Sun corona & Moon aura)
    function createGlowTexture(stops: Array<[number, string]>): THREE.CanvasTexture {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        stops.forEach(([offset, color]) => g.addColorStop(offset, color));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Procedural lunar disc texture with crisp limb and soft feathered maria shading
    const moonDiscTex = (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      if (ctx) {
        const cx = 128;
        const cy = 128;
        const r = 112;

        // Symmetrical luminous silver-ivory lunar disc with anti-aliased limb
        const base = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        base.addColorStop(0, '#ffffff');
        base.addColorStop(0.74, '#f3f9ff');
        base.addColorStop(0.91, '#d8ebf8');
        base.addColorStop(0.97, 'rgba(210, 234, 250, 0.55)');
        base.addColorStop(1, 'rgba(210, 234, 250, 0)');
        ctx.fillStyle = base;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        // Soft feathered lunar maria clipped cleanly inside the disc
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
        ctx.clip();

        const maria: Array<[number, number, number, number]> = [
          [102, 100, 34, 0.08],
          [148, 114, 28, 0.065],
          [116, 152, 30, 0.06],
          [154, 154, 22, 0.055],
        ];
        maria.forEach(([mx, my, mr, alpha]) => {
          const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
          mg.addColorStop(0, `rgba(118, 152, 182, ${alpha})`);
          mg.addColorStop(0.65, `rgba(118, 152, 182, ${alpha * 0.45})`);
          mg.addColorStop(1, 'rgba(118, 152, 182, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    })();

    const sunGlowTex = createGlowTexture([
      [0, 'rgba(255, 252, 232, 1)'],
      [0.18, 'rgba(255, 239, 184, 0.92)'],
      [0.42, 'rgba(255, 214, 132, 0.44)'],
      [0.72, 'rgba(255, 198, 120, 0.12)'],
      [1, 'rgba(255, 198, 120, 0)'],
    ]);

    const moonGlowTex = createGlowTexture([
      [0, 'rgba(220, 244, 255, 0.65)'],
      [0.32, 'rgba(136, 206, 245, 0.32)'],
      [0.65, 'rgba(66, 148, 204, 0.1)'],
      [1, 'rgba(40, 110, 175, 0)'],
    ]);

    // -------------------------------------------------------------------------
    // Distant Glowing Sun Group (Light Mode)
    // -------------------------------------------------------------------------
    const sunGroup = new THREE.Group();
    scene.add(sunGroup);

    const sunCoreGeo = new THREE.CircleGeometry(0.92, 48);
    const sunCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfff8de,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
    sunGroup.add(sunCore);

    const sunHaloGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const sunHaloMat = new THREE.MeshBasicMaterial({
      map: sunGlowTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sunHalo = new THREE.Mesh(sunHaloGeo, sunHaloMat);
    sunHalo.position.z = -0.05;
    sunGroup.add(sunHalo);

    // -------------------------------------------------------------------------
    // Distant Glowing Moon Group (Dark Mode)
    // -------------------------------------------------------------------------
    const moonGroup = new THREE.Group();
    scene.add(moonGroup);

    const moonCoreGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const moonCoreMat = new THREE.MeshBasicMaterial({
      map: moonDiscTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const moonCore = new THREE.Mesh(moonCoreGeo, moonCoreMat);
    moonGroup.add(moonCore);

    const moonHaloGeo = new THREE.PlaneGeometry(6.8, 6.8);
    const moonHaloMat = new THREE.MeshBasicMaterial({
      map: moonGlowTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const moonHalo = new THREE.Mesh(moonHaloGeo, moonHaloMat);
    moonHalo.position.z = -0.05;
    moonGroup.add(moonHalo);

    // -------------------------------------------------------------------------
    // Subtle Twinkling Night Sky Stars (Visible in Dark Mode)
    // -------------------------------------------------------------------------
    const starCount = 110;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      // Deterministic pseudo-random scatter across upper horizon sky
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.5) * 24634.6345;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      starPositions[i * 3] = (r1 - 0.5) * 28;
      starPositions[i * 3 + 1] = 1.6 + r2 * 8.2;
      starPositions[i * 3 + 2] = -14 - (i % 5) * 1.2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xdff4ff,
      size: 0.085,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // -------------------------------------------------------------------------
    // Night Mode Flowing Aurora Borealis (Northern Lights Shader)
    // -------------------------------------------------------------------------
    const auroraUniforms = {
      uTime: { value: 0 },
      uNight: { value: targetNightRef.current },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const auroraGeo = new THREE.PlaneGeometry(46, 15, 1, 1);
    const auroraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: auroraUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uNight;
        uniform vec2 uMouse;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise2D(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        void main() {
          if (uNight <= 0.005) discard;

          vec2 uv = vUv;
          float t = uTime * 0.24;
          float mx = uMouse.x * 0.14;
          float my = uMouse.y * 0.08;

          // Flowing multi-ribbon aurora curtain curves arching across the upper night sky
          float x = uv.x * 3.4 + mx;
          float wave1 = 0.44 + my + sin(x * 1.45 + t * 1.2) * 0.12 + sin(x * 2.9 - t * 0.85) * 0.055;
          float wave2 = 0.56 + my * 0.7 + cos(x * 1.15 - t * 0.95 + 1.2) * 0.14 + sin(x * 2.4 + t * 1.1) * 0.05;
          float wave3 = 0.34 + my * 1.2 + sin(x * 1.85 - t * 0.65 + 2.6) * 0.10;

          // Vertical magnetic curtain rays shimmering along each ribbon
          float n1 = noise2D(vec2(uv.x * 16.0 + t * 0.6, uv.y * 2.2 - t * 0.25));
          float n2 = noise2D(vec2(uv.x * 28.0 - t * 0.45, uv.y * 3.0 + t * 0.18));
          float rays = 0.52 + 0.48 * smoothstep(0.25, 0.85, n1 * 0.65 + n2 * 0.35);

          // Asymmetric upward fading ribbons (bright lower edge fading upward into high sky)
          float d1 = uv.y - wave1;
          float band1 = exp(-pow(d1 * (d1 > 0.0 ? 4.4 : 11.5), 2.0));

          float d2 = uv.y - wave2;
          float band2 = exp(-pow(d2 * (d2 > 0.0 ? 3.8 : 9.5), 2.0));

          float d3 = uv.y - wave3;
          float band3 = exp(-pow(d3 * (d3 > 0.0 ? 5.2 : 12.5), 2.0));

          // Bioluminescent cyan, pelagic teal, emerald & subtle high-altitude violet
          vec3 cyanTeal = vec3(0.14, 0.88, 0.96);
          vec3 emerald = vec3(0.16, 0.92, 0.68);
          vec3 violet = vec3(0.46, 0.34, 0.94);

          vec3 col1 = mix(emerald, cyanTeal, smoothstep(-0.04, 0.16, d1));
          vec3 col2 = mix(cyanTeal, violet, smoothstep(0.02, 0.24, d2));
          vec3 col3 = mix(vec3(0.10, 0.72, 0.88), emerald, smoothstep(-0.02, 0.15, d3));

          vec3 auroraColor = (col1 * band1 * 0.95 + col2 * band2 * 0.72 + col3 * band3 * 0.55) * rays;

          // Soft edge dissolve on all 4 sides (zero visible plane borders)
          float edgeX = smoothstep(0.04, 0.28, uv.x) * (1.0 - smoothstep(0.76, 0.98, uv.x));
          float edgeY = smoothstep(0.06, 0.30, uv.y) * (1.0 - smoothstep(0.74, 0.98, uv.y));
          float intensity = clamp((band1 * 0.62 + band2 * 0.48 + band3 * 0.36) * rays, 0.0, 0.85);
          float alpha = intensity * edgeX * edgeY * uNight * 0.68;

          gl_FragColor = vec4(auroraColor, alpha);
        }
      `,
    });

    const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
    auroraMesh.position.set(1.2, 4.3, -13.2);
    scene.add(auroraMesh);

    // -------------------------------------------------------------------------
    // Shimmering Distant Ocean Water Surface + Sun/Moon Specular Column
    // -------------------------------------------------------------------------
    const waterWidth = 40;
    const shimmerUniforms = {
      uTime: { value: 0 },
      uNight: { value: targetNightRef.current },
      uSunX: { value: 0.5 + 4.25 / waterWidth },
    };

    const waterGeo = new THREE.PlaneGeometry(waterWidth, 18, 48, 24);
    waterGeo.rotateX(-Math.PI / 2);

    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: shimmerUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vWave;

        void main() {
          vUv = uv;
          vec3 pos = position;
          float w1 = sin(pos.x * 0.65 - uTime * 1.9 + pos.z * 0.4) * 0.09;
          float w2 = cos(pos.x * 1.15 + uTime * 1.4 - pos.z * 0.85) * 0.055;
          pos.y += (w1 + w2) * smoothstep(0.0, 0.55, uv.y);
          vWave = w1 + w2;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uNight;
        uniform float uSunX;
        varying vec2 vUv;
        varying float vWave;

        void main() {
          // Distance to distant sun/moon horizontal reflection column
          float dx = abs(vUv.x - uSunX);
          float depthFade = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));
          float spread = mix(0.028, 0.14, vUv.y);

          // Sparkling broken reflection glints riding animated wave ripples
          float ripple = sin(vUv.y * 62.0 - uTime * 3.2 + vWave * 14.0) * 0.5 + 0.5;
          float ripple2 = sin(vUv.y * 108.0 + uTime * 2.4 + vUv.x * 28.0) * 0.5 + 0.5;
          float column = exp(-(dx * dx) / (spread * spread));
          float glint = column * (0.4 + 0.6 * pow(ripple * ripple2, 0.65));

          // Base shallow horizon water tint blending seamlessly into Hero sky & bottom waves
          vec3 dayWater = vec3(0.24, 0.74, 0.86);
          vec3 nightWater = vec3(0.05, 0.21, 0.36);
          vec3 baseColor = mix(dayWater, nightWater, uNight);

          vec3 dayGlint = vec3(1.0, 0.96, 0.84);
          vec3 nightGlint = vec3(0.72, 0.93, 1.0);
          vec3 glintColor = mix(dayGlint, nightGlint, uNight);

          vec3 finalColor = mix(baseColor, glintColor, clamp(glint * 1.15, 0.0, 1.0));
          float baseAlpha = smoothstep(0.0, 0.25, vUv.y) * 0.42;
          float glintAlpha = glint * 0.78;
          float alpha = clamp((baseAlpha + glintAlpha) * depthFade, 0.0, 0.9);

          // Soft outer edge fade so horizon dissolves cleanly on left/right edges
          float edgeFade = smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
          gl_FragColor = vec4(finalColor, alpha * edgeFade);
        }
      `,
    });

    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.set(0, -1.35, -2.5);
    scene.add(waterMesh);

    // Responsive celestial framing: upper-right sky on mobile/tablet (zero text overlap),
    // classic open right horizon on desktop split layout
    const getCelestialLayout = () => {
      const w = container.clientWidth;
      if (w < 768) {
        return { anchorX: 1.95, sunY: 5.55, moonY: 5.65, scale: 0.66 };
      }
      if (w < 1024) {
        return { anchorX: 3.15, sunY: 4.45, moonY: 4.55, scale: 0.84 };
      }
      return { anchorX: 4.25, sunY: 2.55, moonY: 2.7, scale: 1.0 };
    };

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
        // Re-render synchronously so resizing never flashes a blank WebGL buffer
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    // -------------------------------------------------------------------------
    // Interactive Mouse-Following Parallax (with touch ambient drift fallback)
    // -------------------------------------------------------------------------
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

    // -------------------------------------------------------------------------
    // Animation Loop (afterDraw paced on software WebGL, 60fps on GPU)
    // -------------------------------------------------------------------------
    let lastTimestamp = performance.now();
    let elapsed = 0;
    let currentNight = targetNightRef.current;
    let frameId = 0;
    let disposed = false;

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
      }

      // Smooth damped rising/setting celestial transition between Sun (0) and Moon (1)
      currentNight = THREE.MathUtils.damp(
        currentNight,
        targetNightRef.current,
        prefersReducedMotion ? 20 : 3.8,
        delta || 0.016,
      );

      // Update damped parallax (interactive mouse follow on desktop, gentle drift on touch)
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

      // Subtle camera gaze shift for depth across horizon layers
      camera.position.x = px * 0.32;
      camera.position.y = 1.35 + py * 0.16;
      camera.lookAt(px * 0.14, 0.7 + py * 0.08, 0);

      const { anchorX, sunY, moonY, scale } = getCelestialLayout();
      const dayAlpha = THREE.MathUtils.clamp(1 - currentNight * 1.15, 0, 1);
      const nightAlpha = THREE.MathUtils.clamp((currentNight - 0.05) * 1.15, 0, 1);

      const parallaxAnchorX = anchorX + px * 0.72;
      const parallaxOffsetY = py * 0.36;

      // Sun sets downward into the horizon as Dark Mode activates
      sunGroup.position.set(
        parallaxAnchorX,
        THREE.MathUtils.lerp(sunY, -0.45, currentNight) + parallaxOffsetY,
        -11.5,
      );
      sunGroup.scale.setScalar(scale);
      sunCoreMat.opacity = dayAlpha;
      sunHaloMat.opacity = dayAlpha * (0.86 + Math.sin(elapsed * 1.2) * 0.08);
      const sunPulse = 1 + Math.sin(elapsed * 0.9) * 0.035;
      sunHalo.scale.set(sunPulse, sunPulse, 1);

      // Moon rises cleanly over the distant horizon as Dark Mode activates
      moonGroup.position.set(
        parallaxAnchorX,
        THREE.MathUtils.lerp(-0.55, moonY, currentNight) + parallaxOffsetY,
        -11.5,
      );
      moonGroup.scale.setScalar(scale);
      moonCoreMat.opacity = nightAlpha;
      moonHaloMat.opacity = nightAlpha * (0.82 + Math.cos(elapsed * 1.0) * 0.07);

      // Subtle twinkling night stars with far-depth parallax
      stars.position.set(px * 0.48, py * 0.24, 0);
      starMat.opacity = nightAlpha * (0.72 + Math.sin(elapsed * 1.8) * 0.12);

      // Flowing Night Mode Aurora Borealis following sky parallax
      auroraMesh.position.set(1.2 + px * 1.05, 4.3 + py * 0.45, -13.2);
      auroraUniforms.uTime.value = elapsed;
      auroraUniforms.uNight.value = nightAlpha;
      auroraUniforms.uMouse.value.set(px, py);

      // Update ocean reflection shader uniforms aligned directly under live celestial anchor
      shimmerUniforms.uTime.value = elapsed;
      shimmerUniforms.uNight.value = currentNight;
      shimmerUniforms.uSunX.value = 0.5 + parallaxAnchorX / waterWidth;

      renderer.render(scene, camera);

      if (prefersReducedMotion && Math.abs(currentNight - targetNightRef.current) < 0.005) {
        // Keep checking gently only when theme switches
        frameId = window.setTimeout(tick, 180);
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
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
      starGeo.dispose();
      starMat.dispose();
      auroraGeo.dispose();
      auroraMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      sunGlowTex.dispose();
      moonGlowTex.dispose();
      moonDiscTex.dispose();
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
