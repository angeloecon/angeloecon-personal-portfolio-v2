import * as THREE from 'three';
import { SUNKEN_SHIP_COLORS, SUNKEN_SHIP_RIBS } from '@/constants/oceanVisuals';

export interface SwayingSailRef {
  mesh: THREE.Mesh;
  baseRx: number;
  baseRz: number;
  phase: number;
}

export interface BuiltSunkenShipScene {
  wreckGroup: THREE.Group;
  sails: SwayingSailRef[];
  baseWreckYaw: number;
}

export function buildSunkenShipScene(
  scene: THREE.Scene,
  track: <T extends { dispose: () => void }>(item: T) => T,
): BuiltSunkenShipScene {
  scene.fog = new THREE.FogExp2(SUNKEN_SHIP_COLORS.fog, 0.046);

  const hemiLight = new THREE.HemisphereLight(
    SUNKEN_SHIP_COLORS.hemiSky,
    SUNKEN_SHIP_COLORS.hemiGround,
    1.45,
  );
  scene.add(hemiLight);

  const backPelagicLight = new THREE.DirectionalLight(SUNKEN_SHIP_COLORS.backLight, 1.05);
  backPelagicLight.position.set(-7, 11, -12);
  scene.add(backPelagicLight);

  const frontFillLight = new THREE.DirectionalLight(SUNKEN_SHIP_COLORS.frontLight, 0.52);
  frontFillLight.position.set(8, 5, 12);
  scene.add(frontFillLight);

  const hullMat = track(
    new THREE.MeshStandardMaterial({
      color: SUNKEN_SHIP_COLORS.hull,
      roughness: 0.94,
      metalness: 0.04,
    }),
  );
  const darkTimberMat = track(
    new THREE.MeshStandardMaterial({
      color: SUNKEN_SHIP_COLORS.darkTimber,
      roughness: 0.96,
      metalness: 0.03,
    }),
  );
  const mastMat = track(
    new THREE.MeshStandardMaterial({
      color: SUNKEN_SHIP_COLORS.mast,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );
  const sailMat = track(
    new THREE.MeshStandardMaterial({
      color: SUNKEN_SHIP_COLORS.sail,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const seabedMat = track(
    new THREE.MeshStandardMaterial({
      color: SUNKEN_SHIP_COLORS.seabed,
      roughness: 0.98,
      metalness: 0.0,
    }),
  );

  const wreckGroup = new THREE.Group();
  const baseWreckYaw = 0.26;
  wreckGroup.position.set(-1.55, -1.45, -2.2);
  wreckGroup.rotation.set(0.06, baseWreckYaw, -0.13);
  scene.add(wreckGroup);

  const hullShape = new THREE.Shape();
  hullShape.moveTo(-6.2, 1.75);
  hullShape.quadraticCurveTo(-5.4, 0.35, -4.45, -0.65);
  hullShape.lineTo(4.3, -0.75);
  hullShape.quadraticCurveTo(5.55, 0.15, 6.25, 2.55);
  hullShape.lineTo(4.0, 2.38);
  hullShape.lineTo(3.25, 1.52);
  hullShape.lineTo(0.85, 1.48);
  hullShape.lineTo(0.35, 1.02);
  hullShape.lineTo(-0.55, 1.08);
  hullShape.lineTo(-1.1, 1.5);
  hullShape.lineTo(-4.15, 1.56);
  hullShape.lineTo(-4.65, 1.98);
  hullShape.closePath();

  const hullGeo = track(
    new THREE.ExtrudeGeometry(hullShape, {
      depth: 2.35,
      bevelEnabled: true,
      bevelThickness: 0.28,
      bevelSize: 0.18,
      bevelSegments: 3,
    }),
  );
  hullGeo.translate(0, 0, -1.175);
  wreckGroup.add(new THREE.Mesh(hullGeo, hullMat));

  const sternCabinGeo = track(new THREE.BoxGeometry(2.25, 1.05, 2.1));
  const sternCabin = new THREE.Mesh(sternCabinGeo, darkTimberMat);
  sternCabin.position.set(4.85, 2.45, 0);
  sternCabin.rotation.z = 0.08;
  wreckGroup.add(sternCabin);

  const ribGeo = track(new THREE.BoxGeometry(0.14, 1.15, 0.14));
  for (const rib of SUNKEN_SHIP_RIBS) {
    const mesh = new THREE.Mesh(ribGeo, darkTimberMat);
    mesh.position.set(rib.x, rib.y, rib.z);
    mesh.rotation.z = rib.rz;
    mesh.scale.set(1, rib.s, 1);
    wreckGroup.add(mesh);
  }

  const bowspritGeo = track(new THREE.CylinderGeometry(0.06, 0.19, 4.6, 10));
  const bowsprit = new THREE.Mesh(bowspritGeo, mastMat);
  bowsprit.position.set(-7.4, 2.85, 0);
  bowsprit.rotation.z = 1.02;
  wreckGroup.add(bowsprit);

  const foremastGeo = track(new THREE.CylinderGeometry(0.09, 0.19, 5.2, 10));
  const foremast = new THREE.Mesh(foremastGeo, mastMat);
  foremast.position.set(-3.15, 3.85, 0);
  foremast.rotation.z = 0.07;
  wreckGroup.add(foremast);

  const foreYardGeo = track(new THREE.CylinderGeometry(0.055, 0.085, 3.3, 8));
  const foreYard = new THREE.Mesh(foreYardGeo, mastMat);
  foreYard.position.set(-3.28, 5.15, 0.16);
  foreYard.rotation.z = Math.PI * 0.5 + 0.16;
  foreYard.rotation.y = 0.28;
  wreckGroup.add(foreYard);

  const mainmastGeo = track(new THREE.CylinderGeometry(0.1, 0.24, 7.6, 12));
  const mainmast = new THREE.Mesh(mainmastGeo, mastMat);
  mainmast.position.set(-0.15, 4.85, 0);
  mainmast.rotation.z = -0.05;
  wreckGroup.add(mainmast);

  const brokenTipGeo = track(new THREE.CylinderGeometry(0.045, 0.09, 1.7, 8));
  const brokenTip = new THREE.Mesh(brokenTipGeo, mastMat);
  brokenTip.position.set(0.32, 8.2, 0.12);
  brokenTip.rotation.z = -0.62;
  wreckGroup.add(brokenTip);

  const crowsNestGeo = track(new THREE.CylinderGeometry(0.56, 0.42, 0.44, 10));
  const crowsNest = new THREE.Mesh(crowsNestGeo, darkTimberMat);
  crowsNest.position.set(-0.02, 6.75, 0);
  crowsNest.rotation.z = -0.05;
  wreckGroup.add(crowsNest);

  const mainLowerYardGeo = track(new THREE.CylinderGeometry(0.065, 0.11, 4.9, 8));
  const mainLowerYard = new THREE.Mesh(mainLowerYardGeo, mastMat);
  mainLowerYard.position.set(-0.18, 4.45, 0.22);
  mainLowerYard.rotation.z = Math.PI * 0.5 - 0.14;
  mainLowerYard.rotation.y = -0.22;
  wreckGroup.add(mainLowerYard);

  const mainUpperYardGeo = track(new THREE.CylinderGeometry(0.05, 0.085, 3.65, 8));
  const mainUpperYard = new THREE.Mesh(mainUpperYardGeo, mastMat);
  mainUpperYard.position.set(-0.05, 6.15, 0.18);
  mainUpperYard.rotation.z = Math.PI * 0.5 + 0.19;
  mainUpperYard.rotation.y = 0.18;
  wreckGroup.add(mainUpperYard);

  const mizzenGeo = track(new THREE.CylinderGeometry(0.075, 0.17, 4.3, 10));
  const mizzenmast = new THREE.Mesh(mizzenGeo, mastMat);
  mizzenmast.position.set(3.25, 3.9, 0);
  mizzenmast.rotation.z = -0.14;
  wreckGroup.add(mizzenmast);

  const mizzenYardGeo = track(new THREE.CylinderGeometry(0.045, 0.075, 2.7, 8));
  const mizzenYard = new THREE.Mesh(mizzenYardGeo, mastMat);
  mizzenYard.position.set(3.48, 4.85, 0.15);
  mizzenYard.rotation.z = Math.PI * 0.5 - 0.24;
  mizzenYard.rotation.y = 0.25;
  wreckGroup.add(mizzenYard);

  const createTatteredSail = (width: number, height: number, billow: number) => {
    const geo = track(new THREE.PlaneGeometry(width, height, 10, 8));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const u = THREE.MathUtils.clamp((vx + width / 2) / width, 0, 1);
      const v = THREE.MathUtils.clamp((vy + height / 2) / height, 0, 1);
      const tearWave =
        Math.sin(u * Math.PI * 5.2) * 0.24 + Math.cos(u * Math.PI * 9.0) * 0.12;
      const bottomFactor = Math.pow(Math.max(0, 1 - v), 1.5);
      const nextY = vy + bottomFactor * tearWave;
      const zCurve =
        Math.sin(u * Math.PI) * Math.sin(Math.max(0, 1 - v) * Math.PI * 0.85) * billow;
      pos.setY(i, nextY);
      pos.setZ(i, zCurve);
    }
    geo.computeVertexNormals();
    geo.translate(0, -height * 0.5, 0);
    return new THREE.Mesh(geo, sailMat);
  };

  const sails: SwayingSailRef[] = [];

  const mainSail = createTatteredSail(3.8, 1.65, 0.55);
  mainSail.position.set(-0.22, 4.42, 0.24);
  mainSail.rotation.set(0.08, -0.22, -0.14);
  wreckGroup.add(mainSail);
  sails.push({ mesh: mainSail, baseRx: 0.08, baseRz: -0.14, phase: 0.4 });

  const topSail = createTatteredSail(2.75, 1.35, 0.42);
  topSail.position.set(-0.08, 6.12, 0.2);
  topSail.rotation.set(0.05, 0.18, 0.19);
  wreckGroup.add(topSail);
  sails.push({ mesh: topSail, baseRx: 0.05, baseRz: 0.19, phase: 2.1 });

  const foreSail = createTatteredSail(2.35, 1.4, 0.38);
  foreSail.position.set(-3.3, 5.12, 0.18);
  foreSail.rotation.set(0.07, 0.28, 0.16);
  wreckGroup.add(foreSail);
  sails.push({ mesh: foreSail, baseRx: 0.07, baseRz: 0.16, phase: 4.0 });

  const seabedGeo = track(new THREE.PlaneGeometry(46, 26, 28, 16));
  seabedGeo.rotateX(-Math.PI / 2);
  const sbPos = seabedGeo.attributes.position;
  for (let i = 0; i < sbPos.count; i += 1) {
    const sx = sbPos.getX(i);
    const sz = sbPos.getZ(i);
    const ridge =
      Math.sin(sx * 0.22 + 0.6) * 0.52 +
      Math.cos(sz * 0.28) * 0.38 +
      Math.sin((sx + sz) * 0.14) * 0.26;
    sbPos.setY(i, ridge);
  }
  seabedGeo.computeVertexNormals();
  const seabedMesh = new THREE.Mesh(seabedGeo, seabedMat);
  seabedMesh.position.set(0, -2.35, -3.5);
  scene.add(seabedMesh);

  return { wreckGroup, sails, baseWreckYaw };
}
