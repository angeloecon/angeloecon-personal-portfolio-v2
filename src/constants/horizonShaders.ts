export const HORIZON_WATER_WIDTH = 40;

export const SUN_GLOW_STOPS: Array<[number, string]> = [
  [0, 'rgba(255, 243, 194, 0.72)'],
  [0.24, 'rgba(254, 219, 126, 0.44)'],
  [0.5, 'rgba(253, 224, 148, 0.18)'],
  [0.78, 'rgba(255, 246, 218, 0.04)'],
  [1, 'rgba(255, 246, 218, 0)'],
];

export const MOON_GLOW_STOPS: Array<[number, string]> = [
  [0, 'rgba(226, 245, 255, 0.54)'],
  [0.3, 'rgba(168, 226, 252, 0.28)'],
  [0.62, 'rgba(102, 204, 246, 0.1)'],
  [1, 'rgba(56, 174, 232, 0)'],
];

export const CELESTIAL_SPHERE_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vViewNormal;
  varying vec3 vViewPosition;
  void main() {
    vUv = uv;
    vViewNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const CARTOON_MOON_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vViewNormal;
  varying vec3 vViewPosition;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    vec3 n = normalize(vViewNormal);
    vec3 viewDir = normalize(vViewPosition);
    float ndotv = clamp(dot(n, viewDir), 0.0, 1.0);

    float softLight = dot(n, normalize(vec3(-0.36, 0.42, 0.83)));
    float cartoonWrap = mix(0.86, 1.04, smoothstep(-0.35, 0.82, softLight));
    vec3 col = tex.rgb * cartoonWrap;

    float rimLift = pow(1.0 - ndotv, 2.8) * 0.14;
    col = mix(col, vec3(0.92, 0.96, 1.0), rimLift);

    float edgeAlpha = smoothstep(0.0, 0.10, ndotv);
    float alpha = edgeAlpha * uOpacity;
    if (alpha <= 0.004) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export const CARTOON_SUN_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vViewNormal;
  varying vec3 vViewPosition;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    vec3 n = normalize(vViewNormal);
    vec3 viewDir = normalize(vViewPosition);
    float ndotv = clamp(dot(n, viewDir), 0.0, 1.0);

    float warmWrap = mix(0.95, 1.06, smoothstep(0.12, 0.95, ndotv));
    vec3 col = tex.rgb * warmWrap;
    col = mix(col, vec3(1.0, 0.91, 0.45), pow(1.0 - ndotv, 2.0) * 0.25);

    float fuzzyEdge = smoothstep(0.0, 0.26, ndotv);
    float alpha = fuzzyEdge * uOpacity;
    if (alpha <= 0.004) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export const NIGHT_SKY_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

export const NIGHT_SKY_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uNight;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.345);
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
    float nightAlpha = clamp((uNight - 0.04) * 1.15, 0.0, 1.0);
    if (nightAlpha <= 0.002) discard;

    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float aboveHorizon = smoothstep(0.32, 0.48, uv.y);
    vec2 nightParallax = uMouse * nightAlpha;

    vec3 accumPremul = vec3(0.0);
    float accumAlpha = 0.0;

    vec2 starUv = (uv - vec2(0.5)) * vec2(aspect, 1.0) - nightParallax * 0.018;
    vec2 grid = starUv * 30.0;
    vec2 cell = floor(grid);
    vec2 local = fract(grid) - 0.5;
    float rnd = hash21(cell);
    if (rnd > 0.905 && uv.y > 0.44) {
      vec2 jitter = vec2(hash21(cell + 19.1) - 0.5, hash21(cell + 41.7) - 0.5) * 0.62;
      float dStar = length(local - jitter);
      float twinkle = 0.58 + 0.42 * sin(uTime * (1.4 + fract(rnd * 37.0) * 2.2) + rnd * 62.8);
      float starA = smoothstep(0.085, 0.012, dStar) * twinkle * smoothstep(0.44, 0.58, uv.y) * nightAlpha * 0.88;
      vec3 starCol = vec3(0.88, 0.97, 1.0);
      accumPremul = starCol * starA + accumPremul * (1.0 - starA);
      accumAlpha = starA + accumAlpha * (1.0 - starA);
    }

    float t = uTime * 0.22;
    float ax = uv.x * 2.55 + nightParallax.x * 0.16;
    float ayShift = nightParallax.y * 0.032;

    float wave1 = 0.72 + ayShift + sin(ax * 1.35 + t * 1.1) * 0.075 + sin(ax * 2.7 - t * 0.75) * 0.032;
    float wave2 = 0.81 + ayShift * 0.7 + cos(ax * 1.08 - t * 0.88 + 1.4) * 0.085 + sin(ax * 2.1 + t * 0.95) * 0.028;
    float wave3 = 0.65 + ayShift * 1.15 + sin(ax * 1.75 - t * 0.62 + 2.7) * 0.062;

    float rayN1 = noise2D(vec2(uv.x * (aspect * 8.0 + 4.0) + t * 0.45 + nightParallax.x * 0.5, uv.y * 2.4 - t * 0.2));
    float rayN2 = noise2D(vec2(uv.x * (aspect * 14.0 + 6.0) - t * 0.32, uv.y * 3.2 + t * 0.14));
    float rays = 0.56 + 0.44 * smoothstep(0.24, 0.84, rayN1 * 0.64 + rayN2 * 0.36);

    float d1 = uv.y - wave1;
    float band1 = exp(-pow(d1 * (d1 > 0.0 ? 5.6 : 13.5), 2.0));

    float d2 = uv.y - wave2;
    float band2 = exp(-pow(d2 * (d2 > 0.0 ? 4.8 : 11.5), 2.0));

    float d3 = uv.y - wave3;
    float band3 = exp(-pow(d3 * (d3 > 0.0 ? 6.4 : 15.0), 2.0));

    vec3 auroraEmerald = vec3(0.14, 0.92, 0.70);
    vec3 auroraCyan = vec3(0.16, 0.86, 0.97);
    vec3 auroraViolet = vec3(0.46, 0.38, 0.94);

    vec3 c1 = mix(auroraEmerald, auroraCyan, smoothstep(-0.03, 0.14, d1));
    vec3 c2 = mix(auroraCyan, auroraViolet, smoothstep(0.01, 0.18, d2));
    vec3 c3 = mix(vec3(0.10, 0.72, 0.90), auroraEmerald, smoothstep(-0.02, 0.12, d3));

    float w1 = band1 * 0.54;
    float w2 = band2 * 0.38;
    float w3 = band3 * 0.28;
    float wSum = max(w1 + w2 + w3, 0.0001);
    vec3 auroraCol = (c1 * w1 + c2 * w2 + c3 * w3) / wSum;

    float verticalMask = aboveHorizon * smoothstep(1.0, 0.86, uv.y);
    float auroraA = clamp((w1 + w2 + w3) * rays * verticalMask * nightAlpha * 0.62, 0.0, 0.60);

    accumPremul = auroraCol * auroraA + accumPremul * (1.0 - auroraA);
    accumAlpha = auroraA + accumAlpha * (1.0 - auroraA);

    if (accumAlpha <= 0.002) discard;
    vec3 finalColor = clamp(accumPremul / max(accumAlpha, 0.0001), 0.0, 1.0);
    gl_FragColor = vec4(finalColor, clamp(accumAlpha, 0.0, 1.0));
  }
`;

export const WATER_VERTEX_SHADER = `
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
`;

export const WATER_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uNight;
  uniform float uSunX;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    float dx = abs(vUv.x - uSunX);
    float depthFade = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));
    float spread = mix(0.028, 0.14, vUv.y);

    float ripple = sin(vUv.y * 62.0 - uTime * 3.2 + vWave * 14.0) * 0.5 + 0.5;
    float ripple2 = sin(vUv.y * 108.0 + uTime * 2.4 + vUv.x * 28.0) * 0.5 + 0.5;
    float column = exp(-(dx * dx) / (spread * spread));
    float glint = column * (0.4 + 0.6 * pow(ripple * ripple2, 0.65));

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

    float edgeFade = smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
    gl_FragColor = vec4(finalColor, alpha * edgeFade);
  }
`;
