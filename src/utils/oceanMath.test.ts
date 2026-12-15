import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANGLER_TOUCH_REVEAL_MS,
  DEPTH_GAUGE_STOPS,
  computeAmbientFishLaneSpec,
  computeAnglerFishRevealState,
  computeBubbleTravel,
  computeCursorDepthProfile,
  computeDepthMetrics,
  computeEquirectangularXScale,
  computeDockFlightStartPose,
  computeFishPose,
  computeHeroBrandFlightPose,
  computeHeroBrandScale,
  computePlanetarySpinStep,
  computePreloaderWaveOffset,
  computeSectionAnchoredDepth,
  computeSkyParallax,
  computeSunkenShipParallax,
  createRandomBubbleBurst,
  filterGalleryItems,
  formatDepthMeters,
  resolveActiveDepthStop,
  resolveHeroBrandDockTarget,
  validateContactForm,
} from './oceanMath';
import { Gallery_Groups_alt, TECH_STACK_BUBBLES } from '../data/portfolioData';

test('computeDepthMetrics maps scroll progress to ocean depth zones accurately', () => {
  const surface = computeDepthMetrics(0);
  assert.equal(surface.depthMeters, 0);
  assert.equal(surface.zone, 'surface');
  assert.equal(surface.isLightSurface, true);

  const twilight = computeDepthMetrics(0.32);
  assert.equal(twilight.depthMeters, 1280);
  assert.equal(twilight.zone, 'twilight');
  assert.equal(twilight.isLightSurface, false);

  const midnight = computeDepthMetrics(0.65);
  assert.equal(midnight.depthMeters, 2600);
  assert.equal(midnight.zone, 'midnight');

  const abyss = computeDepthMetrics(1.2);
  assert.equal(abyss.progress, 1);
  assert.equal(abyss.depthMeters, 4000);
  assert.equal(abyss.zone, 'abyss');
});

test('computeFishPose reacts to scroll direction, velocity, and depth bioluminescence', () => {
  const surface = computeFishPose(0, 0, 1440, 900, 1);
  assert.ok(surface.y >= 780, 'Expected fish to rest near bottom waterline on surface hero');

  const diving = computeFishPose(0.25, 12, 1440, 900, 1);
  assert.equal(diving.facing, 1);
  assert.ok(diving.tiltDeg > 5, 'Expected positive downward pitch when scrolling down');
  assert.equal(diving.bioluminescence, 0);

  const ascending = computeFishPose(0.85, -14, 1440, 900, 1);
  assert.equal(ascending.facing, -1, 'Expected fish to flip when scrolling up');
  assert.ok(ascending.tiltDeg < -5, 'Expected upward pitch when scrolling up');
  assert.ok(ascending.bioluminescence > 0.7, 'Expected strong bioluminescence in abyss');
  assert.ok(
    ascending.tailDurationSec < 0.75,
    'Expected faster tail wag when swimming at speed',
  );
});

test('filterGalleryItems returns expected subsets for All, Educational Trip, and Journal', () => {
  const all = filterGalleryItems(Gallery_Groups_alt, 'All');
  assert.equal(all.length, Gallery_Groups_alt.length);

  const trips = filterGalleryItems(Gallery_Groups_alt, 'Educational Trip');
  assert.ok(trips.length > 0);
  assert.ok(trips.every((album) => album.category === 'Educational Trip'));

  const journals = filterGalleryItems(Gallery_Groups_alt, 'Journal');
  assert.ok(journals.length > 0);
  assert.ok(journals.every((album) => album.category === 'Journal'));
  assert.equal(trips.length + journals.length, all.length);
});

test('validateContactForm rejects empty or invalid inputs and accepts complete entries', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const badEmail = validateContactForm({
    name: 'Alex Rivera',
    email: 'not-an-email',
    message: 'Hello, would love to collaborate on a 3D site.',
  });
  assert.equal(badEmail.isValid, false);
  assert.equal(badEmail.errors.name, undefined);
  assert.ok(badEmail.errors.email);

  const valid = validateContactForm({
    name: 'Alex Rivera',
    email: 'alex@oceanstudio.io',
    message: 'Excited to collaborate on an interactive Three.js portfolio project.',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeBubbleTravel produces dramatic -260px to -500px upward travel by buoyancy speed', () => {
  const slow = computeBubbleTravel(0.85);
  const fast = computeBubbleTravel(1.4);
  assert.ok(slow <= -250 && slow >= -320, `Expected slow bubble travel in [-320, -250], got ${slow}`);
  assert.ok(fast <= -460 && fast >= -500, `Expected fast bubble travel in [-500, -460], got ${fast}`);
  assert.ok(fast < slow, 'Faster bubble must travel further upward');
});

test('computeCursorDepthProfile transitions cleanly from surface ring to deep bioluminescent flashlight', () => {
  const surface = computeCursorDepthProfile(0.05);
  assert.equal(surface.mode, 'surface');
  assert.equal(surface.flashlightIntensity, 0);

  const midTransition = computeCursorDepthProfile(0.55);
  assert.equal(midTransition.mode, 'transition');
  assert.ok(midTransition.flashlightIntensity > 0 && midTransition.flashlightIntensity < 0.65);

  const deepAbyss = computeCursorDepthProfile(0.95);
  assert.equal(deepAbyss.mode, 'flashlight');
  assert.equal(deepAbyss.flashlightIntensity, 1);
  assert.ok(deepAbyss.spotlightRadiusPx >= 380);
});

test('computePreloaderWaveOffset maps 0-100 percent to rising wave translateY offset', () => {
  assert.equal(computePreloaderWaveOffset(0), 100);
  assert.equal(computePreloaderWaveOffset(50), 50);
  assert.equal(computePreloaderWaveOffset(100), 0);
  assert.equal(computePreloaderWaveOffset(140), 0);
  assert.equal(computePreloaderWaveOffset(-10), 100);
});

test('computeSkyParallax normalizes desktop cursor and drifts gently on touch devices', () => {
  const rightTop = computeSkyParallax(1440, 0, 1440, 800, false, 0);
  assert.equal(rightTop.x, 1);
  assert.equal(rightTop.y, 1);

  const center = computeSkyParallax(720, 400, 1440, 800, false, 0);
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);

  const touchDrift = computeSkyParallax(0, 0, 390, 844, true, 4.1);
  assert.ok(Math.abs(touchDrift.x) <= 0.45);
  assert.ok(Math.abs(touchDrift.y) <= 0.3);
  assert.ok(touchDrift.x !== 0 || touchDrift.y !== 0);
});

test('computeAmbientFishLaneSpec yields varied durations and positive left-to-right boost', () => {
  const upper = computeAmbientFishLaneSpec(0);
  const deeper = computeAmbientFishLaneSpec(3);
  assert.ok(upper.durationSec >= 20 && deeper.durationSec > upper.durationSec);
  assert.ok(upper.scrollBoostPx > 0 && deeper.scrollBoostPx > upper.scrollBoostPx);
});

test('createRandomBubbleBurst produces dense randomized micro/medium/large bubbles and exact 9 tech items', () => {
  // Deterministic LCG RNG for repeatable unit assertions
  let seed = 42;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const desktopBurst = createRandomBubbleBurst(110, 1440, 820, seededRng);
  assert.equal(desktopBurst.length, 110);

  const micro = desktopBurst.filter((b) => b.radius * 2 <= 10.1);
  const large = desktopBurst.filter((b) => b.radius * 2 >= 25.9);
  assert.ok(micro.length > desktopBurst.length * 0.45, 'Majority of burst should be tiny micro-bubbles');
  assert.ok(large.length >= 4, 'Should include occasional larger buoyant bubbles');

  assert.ok(desktopBurst.every((b) => b.radius * 2 >= 3 && b.radius * 2 <= 38.5));
  assert.ok(desktopBurst.every((b) => b.delaySec >= 0 && b.delaySec <= 1.4));
  assert.ok(desktopBurst.every((b) => b.opacity >= 0.15 && b.opacity <= 0.65));

  const avgMicroSpeed = micro.reduce((s, b) => s + b.velocityY, 0) / micro.length;
  const avgLargeSpeed = large.reduce((s, b) => s + b.velocityY, 0) / large.length;
  assert.ok(avgLargeSpeed > avgMicroSpeed, 'Larger bubbles should rise faster than tiny micro-bubbles');

  assert.equal(TECH_STACK_BUBBLES.length, 13);
  assert.deepEqual(
    TECH_STACK_BUBBLES.map((t) => t.name),
    [
      'TypeScript',
      'JavaScript',
      'CSS',
      'SQL',
      'Java',
      'Express.js',
      'Next.js',
      'Postman',
      'Tailwind CSS',
      'Firebase',
      'Figma',
      'Git',
      'DBeaver',
    ],
  );
  const timingSignatures = new Set(
    TECH_STACK_BUBBLES.map((t) => `${t.floatAmp}-${t.floatDuration}-${t.floatDelay}`),
  );
  assert.equal(
    timingSignatures.size,
    TECH_STACK_BUBBLES.length,
    'Every tech bubble should have a distinct float rhythm',
  );
});

test('computeSectionAnchoredDepth lands on exact stop meters, rail progress, and 50% viewport midline switches', () => {
  const anchors = [0, 900, 1850, 3100, 4400, 5600];
  const viewportHeight = 900;

  DEPTH_GAUGE_STOPS.forEach((stop, index) => {
    const scrollY = anchors[index];
    const result = computeSectionAnchoredDepth(
      scrollY,
      scrollY / 5600,
      anchors,
      DEPTH_GAUGE_STOPS,
      viewportHeight,
      anchors,
    );
    assert.equal(result.depthMeters, stop.depthMeters);
    assert.equal(result.activeSectionId, stop.id);
    assert.ok(
      Math.abs(result.railProgress - index / (DEPTH_GAUGE_STOPS.length - 1)) < 1e-6,
      `Expected railProgress at ${stop.id} to align with tick ${index}`,
    );
  });

  // Scrolling up from Gallery (4400) while 80% of viewport is still Gallery (scrollY = 4220) stays on Gallery
  const eightyPercentGallery = computeSectionAnchoredDepth(
    4220,
    4220 / 5600,
    anchors,
    DEPTH_GAUGE_STOPS,
    viewportHeight,
    anchors,
  );
  assert.equal(eightyPercentGallery.activeSectionId, 'gallery');
  assert.ok(eightyPercentGallery.railProgress > 0.7 && eightyPercentGallery.railProgress < 0.8);

  // Exact 50% horizontal midline between Journey (3100) and Gallery (4400) is scrollY = 4400 - 450 = 3950
  const justAboveMidline = computeSectionAnchoredDepth(
    3940,
    3940 / 5600,
    anchors,
    DEPTH_GAUGE_STOPS,
    viewportHeight,
    anchors,
  );
  assert.equal(justAboveMidline.activeSectionId, 'journey');

  const justBelowMidline = computeSectionAnchoredDepth(
    3960,
    3960 / 5600,
    anchors,
    DEPTH_GAUGE_STOPS,
    viewportHeight,
    anchors,
  );
  assert.equal(justBelowMidline.activeSectionId, 'gallery');

  // Scrolling up from Abyss (5600) while 80% of viewport is still Gallery (scrollY = 4580) stays on Gallery
  const galleryBelowTop = computeSectionAnchoredDepth(
    4580,
    4580 / 5600,
    anchors,
    DEPTH_GAUGE_STOPS,
    viewportHeight,
    anchors,
  );
  assert.equal(galleryBelowTop.activeSectionId, 'gallery');
  assert.ok(galleryBelowTop.railProgress > 0.8 && galleryBelowTop.railProgress < 0.9);
});

test('DEPTH_GAUGE_STOPS, formatDepthMeters, and resolveActiveDepthStop map 0m-4,000m stops accurately', () => {
  assert.equal(DEPTH_GAUGE_STOPS.length, 6);
  assert.deepEqual(
    DEPTH_GAUGE_STOPS.map((s) => `${s.depthLabel} ${s.label}`),
    [
      '0m Surface',
      '200m Tech Stack',
      '1,000m Certificates',
      '2,000m Journey',
      '3,000m Gallery',
      '4,000m Abyss',
    ],
  );
  assert.equal(formatDepthMeters(0), '0m');
  assert.equal(formatDepthMeters(1240), '1,240m');
  assert.equal(formatDepthMeters(4000), '4,000m');
  assert.equal(resolveActiveDepthStop(0), 'hero');
  assert.equal(resolveActiveDepthStop(0.15), 'tech-stack');
  assert.equal(resolveActiveDepthStop(0.35), 'certificates');
  assert.equal(resolveActiveDepthStop(0.55), 'journey');
  assert.equal(resolveActiveDepthStop(0.78), 'gallery');
  assert.equal(resolveActiveDepthStop(0.95), 'contact');
});

test('computePlanetarySpinStep advances Y-axis rotation left-to-right and computeEquirectangularXScale compensates poles', () => {
  const step1 = computePlanetarySpinStep(0, 15, 150);
  assert.ok(step1 > 0);
  assert.ok(Math.abs(step1 - Math.PI * 0.2) < 1e-6);

  const fullCycle = computePlanetarySpinStep(0, 150, 150);
  assert.ok(fullCycle < 1e-6 || Math.abs(fullCycle - Math.PI * 2) < 1e-6);

  assert.equal(computeEquirectangularXScale(0.5), 1);
  assert.ok(computeEquirectangularXScale(0.2) > 1.5);
});

test('computeAnglerFishRevealState camouflages body at rest and illuminates on hover or touch', () => {
  assert.equal(ANGLER_TOUCH_REVEAL_MS, 2500);

  const resting = computeAnglerFishRevealState(false, false);
  assert.equal(resting.isRevealed, false);
  assert.ok(resting.bodyOpacity >= 0.03 && resting.bodyOpacity <= 0.08);
  assert.equal(resting.lampScale, 1);
  assert.equal(resting.tiltDeg, 0);

  const hovered = computeAnglerFishRevealState(true, false);
  assert.equal(hovered.isRevealed, true);
  assert.ok(hovered.bodyOpacity >= 0.75 && hovered.bodyOpacity <= 0.9);
  assert.ok(hovered.lampScale > 1.3);
  assert.ok(hovered.castLightOpacity > 0.8);
  assert.notEqual(hovered.tiltDeg, 0);

  const touched = computeAnglerFishRevealState(false, true);
  assert.equal(touched.isRevealed, true);
  assert.equal(touched.bodyOpacity, hovered.bodyOpacity);
});

test('computeSunkenShipParallax returns bounded subtle 3D offsets for pointer and scroll inputs', () => {
  const neutral = computeSunkenShipParallax(0, 0, 0.5);
  assert.equal(neutral.cameraX, 0);
  assert.equal(neutral.cameraY, 0);
  assert.equal(neutral.yawOffset, 0);

  const rightTop = computeSunkenShipParallax(2, 2, 1);
  assert.ok(rightTop.cameraX > 0 && rightTop.cameraX <= 1.2);
  assert.ok(Math.abs(rightTop.yawOffset) <= 0.06);

  const leftBottom = computeSunkenShipParallax(-2, -2, 0);
  assert.ok(leftBottom.cameraX < 0 && leftBottom.cameraX >= -1.2);
  assert.ok(leftBottom.cameraY > rightTop.cameraY);
});

test('resolveHeroBrandDockTarget triggers cleanly near navbar with hysteresis and computeHeroBrandFlightPose interpolates FLIP flight', () => {
  const navTop = 20;

  assert.equal(resolveHeroBrandDockTarget(0, 310, navTop, false), false);
  assert.equal(resolveHeroBrandDockTarget(180, 130, navTop, false), false);
  assert.equal(resolveHeroBrandDockTarget(230, 80, navTop, false), true);

  // Hysteresis band between navTop + 64 (84) and navTop + 96 (116) holds docked state
  assert.equal(resolveHeroBrandDockTarget(210, 100, navTop, true), true);
  assert.equal(resolveHeroBrandDockTarget(185, 125, navTop, true), false);
  assert.equal(resolveHeroBrandDockTarget(10, 80, navTop, true), false);

  const scale = computeHeroBrandScale(71.2, 18);
  const start = computeDockFlightStartPose(
    { left: 124, top: 80, fontSize: 71.2 },
    { left: 28, top: 20, fontSize: 18 },
  );
  const end = { x: 28, y: 20, scale };

  const mid = computeHeroBrandFlightPose(start, end, 0.5);
  assert.equal(mid.x, 76);
  assert.equal(mid.y, 50);
  assert.ok(mid.scale < 1 && mid.scale > scale);

  const clampedStart = computeDockFlightStartPose(
    { left: 124, top: -400, fontSize: 71.2 },
    { left: 28, top: 20, fontSize: 18 },
  );
  assert.equal(clampedStart.y, 4);
});
