import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBubbleTravel,
  computeCursorDepthProfile,
  computeDepthMetrics,
  computeFishPose,
  computePreloaderWaveOffset,
  computeSkyParallax,
  filterGalleryItems,
  validateContactForm,
} from './oceanMath';
import { GALLERY_ITEMS } from '../data/portfolioData';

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

test('filterGalleryItems returns expected subsets for All, Journey 1, and Journey 2', () => {
  const all = filterGalleryItems(GALLERY_ITEMS, 'All');
  assert.equal(all.length, GALLERY_ITEMS.length);

  const j1 = filterGalleryItems(GALLERY_ITEMS, 'Journey 1');
  assert.ok(j1.length > 0);
  assert.ok(j1.every((item) => item.category === 'Journey 1'));

  const j2 = filterGalleryItems(GALLERY_ITEMS, 'Journey 2');
  assert.ok(j2.length > 0);
  assert.ok(j2.every((item) => item.category === 'Journey 2'));
  assert.equal(j1.length + j2.length, all.length);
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
