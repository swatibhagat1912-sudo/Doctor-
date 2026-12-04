import * as THREE from 'three';
import {
  createAnteriorToothGeometry,
  createBoneTexture,
  createBrushedMetalTexture,
  createDentinTexture,
  createEnamelGradientTexture,
  createHelicalThreadGeometry,
  createMolarCrownGeometry,
  createStageBase,
} from './dentalCore';
import type {
  ImplantMaterialType,
  OrthoModeId,
  PediatricModeId,
  RctStageIndex,
} from '../data/clinicData';

export interface ImplantSceneState {
  material: ImplantMaterialType;
  exploded: number; // 0..1
  cutaway: boolean;
}

export interface RctSceneState {
  stage: RctStageIndex; // 0..3
  exploded: number; // 0..1
}

export interface PediatricSceneState {
  mode: PediatricModeId;
  exploded: number; // 0..1
}

export interface OrthoSceneState {
  mode: OrthoModeId;
  alignerLift: number; // 0..1
  alignment: number; // 0..1 (0 = crowded, 1 = aligned)
}

export interface BuiltImplantAssembly {
  group: THREE.Group;
  update: (state: ImplantSceneState, dt: number, elapsed: number) => boolean;
}

export interface BuiltRctAssembly {
  group: THREE.Group;
  update: (state: RctSceneState, dt: number, elapsed: number) => boolean;
}

export interface BuiltPediatricAssembly {
  group: THREE.Group;
  update: (state: PediatricSceneState, dt: number, elapsed: number) => boolean;
}

export interface BuiltOrthoAssembly {
  group: THREE.Group;
  update: (state: OrthoSceneState, dt: number, elapsed: number) => boolean;
}

const _colorTarget = new THREE.Color();

/**
 * 1. Composite 10-Part Dental Implant & Molar Crown Assembly (Hero + Tab A)
 */
export function buildImplantAssembly(options: {
  maxAnisotropy: number;
  isSoftwareGl: boolean;
  includeBonePedestal: boolean;
}): BuiltImplantAssembly {
  const { maxAnisotropy, isSoftwareGl, includeBonePedestal } = options;
  const group = new THREE.Group();

  const enamelTex = createEnamelGradientTexture();
  const brushedTex = createBrushedMetalTexture();
  const boneTex = createBoneTexture(maxAnisotropy);

  // Materials with strong roughness/metalness contrast
  const crownMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: enamelTex,
    roughness: 0.14,
    metalness: 0.0,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
    reflectivity: 0.9,
  });

  const marginCollarMat = new THREE.MeshPhysicalMaterial({
    color: 0xe9e4d8,
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.65,
  });

  // Dynamic fixture/abutment material (lerps cleanly between Titanium and Zirconia)
  const titaniumColor = new THREE.Color(0xb8c2cc);
  const zirconiaFixtureColor = new THREE.Color(0xf4f2eb);
  const goldCollarColor = new THREE.Color(0xc5a86d);

  const fixtureMat = new THREE.MeshPhysicalMaterial({
    color: titaniumColor.clone(),
    roughness: 0.24,
    metalness: 0.92,
    roughnessMap: brushedTex,
    anisotropy: isSoftwareGl ? 0 : 0.72,
    clearcoat: 0.15,
  });

  const threadMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d8e0,
    roughness: 0.18,
    metalness: 0.95,
    anisotropy: isSoftwareGl ? 0 : 0.8,
  });

  const abutmentMat = new THREE.MeshPhysicalMaterial({
    color: goldCollarColor.clone(),
    roughness: 0.2,
    metalness: 0.9,
    roughnessMap: brushedTex,
    anisotropy: isSoftwareGl ? 0 : 0.75,
    clearcoat: 0.2,
  });

  const screwMat = new THREE.MeshStandardMaterial({
    color: 0x00a896,
    roughness: 0.26,
    metalness: 0.85,
  });

  const gingivaMat = new THREE.MeshPhysicalMaterial({
    color: 0xd98089,
    roughness: 0.34,
    metalness: 0.0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
    side: THREE.DoubleSide,
  });

  const boneOuterMat = new THREE.MeshStandardMaterial({
    color: 0xe6dccb,
    roughness: 0.78,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const boneCutMat = new THREE.MeshStandardMaterial({
    map: boneTex,
    color: 0xf2e8d6,
    roughness: 0.86,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // --- Part 1: Anatomical 4-Cusp Molar Crown ---
  const crownGroup = new THREE.Group();
  const crownGeo = createMolarCrownGeometry(0.84, 1.12, false);
  const crownMesh = new THREE.Mesh(crownGeo, crownMat);
  crownMesh.castShadow = true;
  crownMesh.receiveShadow = true;
  crownGroup.add(crownMesh);

  // Cervical porcelain finishing margin
  const marginGeo = new THREE.CylinderGeometry(0.57, 0.52, 0.12, 40);
  const marginMesh = new THREE.Mesh(marginGeo, marginCollarMat);
  marginMesh.position.y = 0.03;
  crownGroup.add(marginMesh);

  // Subtle internal crown bore visible when exploded
  const boreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0xc9c2b4, roughness: 0.55 })
  );
  boreMesh.position.y = -0.01;
  crownGroup.add(boreMesh);
  group.add(crownGroup);

  // --- Part 2: Internal Retention Screw (anodized teal precision detail) ---
  const screwGroup = new THREE.Group();
  const screwHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.14, 24),
    screwMat
  );
  screwHead.position.y = 0.28;
  screwGroup.add(screwHead);

  const screwHexSocket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.04, 6),
    new THREE.MeshStandardMaterial({ color: 0x0a2540, roughness: 0.4, metalness: 0.7 })
  );
  screwHexSocket.position.y = 0.34;
  screwGroup.add(screwHexSocket);

  const screwShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.09, 0.48, 20),
    screwMat
  );
  screwShaft.position.y = -0.02;
  screwGroup.add(screwShaft);

  const screwMiniThread = new THREE.Mesh(
    createHelicalThreadGeometry({
      topY: -0.04,
      bottomY: -0.24,
      topRadius: 0.105,
      bottomRadius: 0.095,
      turns: 4.5,
      tubeRadius: 0.016,
      pointsPerTurn: 16,
    }),
    screwMat
  );
  screwGroup.add(screwMiniThread);
  group.add(screwGroup);

  // --- Part 3: Precision Machined Hexagonal Abutment ---
  const abutmentGroup = new THREE.Group();
  const abutProfile = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.24, -0.34),
    new THREE.Vector2(0.27, -0.08),
    new THREE.Vector2(0.46, 0.04),
    new THREE.Vector2(0.49, 0.16),
    new THREE.Vector2(0.39, 0.24),
    new THREE.Vector2(0.32, 0.72),
    new THREE.Vector2(0.22, 0.76),
    new THREE.Vector2(0.0, 0.76),
  ];
  const abutMesh = new THREE.Mesh(new THREE.LatheGeometry(abutProfile, 40), abutmentMat);
  abutMesh.castShadow = true;
  abutMesh.receiveShadow = true;
  abutmentGroup.add(abutMesh);

  // Anti-rotation conical hex engagement base
  const hexBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.25, 0.24, 6),
    fixtureMat
  );
  hexBase.position.y = -0.28;
  abutmentGroup.add(hexBase);

  // Machined chamfer ring accent
  const ringAccent = new THREE.Mesh(
    new THREE.TorusGeometry(0.47, 0.018, 12, 44),
    new THREE.MeshStandardMaterial({ color: 0x00a896, roughness: 0.3, metalness: 0.75 })
  );
  ringAccent.rotation.x = Math.PI / 2;
  ringAccent.position.y = 0.12;
  abutmentGroup.add(ringAccent);
  group.add(abutmentGroup);

  // --- Part 4: Soft Gingival Cuff Ring ---
  const gingivaGroup = new THREE.Group();
  const gingivaFull = new THREE.Group();
  const gingivaCut = new THREE.Group();

  const gPts = [
    new THREE.Vector2(0.48, -0.2),
    new THREE.Vector2(1.06, -0.22),
    new THREE.Vector2(1.16, 0.02),
    new THREE.Vector2(1.06, 0.24),
    new THREE.Vector2(0.68, 0.3),
    new THREE.Vector2(0.48, 0.18),
    new THREE.Vector2(0.48, -0.2),
  ];
  const gFullMesh = new THREE.Mesh(new THREE.LatheGeometry(gPts, 48), gingivaMat);
  gFullMesh.receiveShadow = true;
  gingivaFull.add(gFullMesh);

  // Half-cutaway gingiva showing mucosal collar thickness (back half z <= 0)
  const gCutMesh = new THREE.Mesh(
    new THREE.LatheGeometry(gPts, 32, Math.PI, Math.PI),
    gingivaMat
  );
  gingivaCut.add(gCutMesh);

  // End caps for cutaway gingiva along x axis
  const gCapShape = new THREE.Shape();
  gCapShape.moveTo(0.48, -0.2);
  gCapShape.lineTo(1.06, -0.22);
  gCapShape.lineTo(1.16, 0.02);
  gCapShape.lineTo(1.06, 0.24);
  gCapShape.lineTo(0.68, 0.3);
  gCapShape.lineTo(0.48, 0.18);
  gCapShape.closePath();
  const gCapGeo = new THREE.ShapeGeometry(gCapShape);
  const gCapMat = new THREE.MeshStandardMaterial({
    color: 0xc66470,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  const gCapRight = new THREE.Mesh(gCapGeo, gCapMat);
  const gCapLeft = new THREE.Mesh(gCapGeo, gCapMat);
  gCapLeft.scale.x = -1;
  gingivaCut.add(gCapRight, gCapLeft);

  gingivaGroup.add(gingivaFull, gingivaCut);
  group.add(gingivaGroup);

  // --- Part 5: Tapered Threaded Dental Implant Fixture ---
  const fixtureGroup = new THREE.Group();
  const fixProfile = [
    new THREE.Vector2(0.0, -1.72),
    new THREE.Vector2(0.18, -1.7),
    new THREE.Vector2(0.24, -1.55),
    new THREE.Vector2(0.32, -0.95),
    new THREE.Vector2(0.41, -0.25),
    new THREE.Vector2(0.44, 0.0),
    new THREE.Vector2(0.41, 0.18),
    new THREE.Vector2(0.36, 0.2),
    new THREE.Vector2(0.0, 0.2),
  ];
  const fixBody = new THREE.Mesh(new THREE.LatheGeometry(fixProfile, 44), fixtureMat);
  fixBody.castShadow = true;
  fixBody.receiveShadow = true;
  fixtureGroup.add(fixBody);

  // Micro-grooves near cervical platform-switching neck (osseo-collar)
  const microThreads = new THREE.Mesh(
    createHelicalThreadGeometry({
      topY: 0.14,
      bottomY: -0.14,
      topRadius: 0.435,
      bottomRadius: 0.425,
      turns: 4.0,
      tubeRadius: 0.017,
      pointsPerTurn: 24,
    }),
    threadMat
  );
  fixtureGroup.add(microThreads);

  // Primary aggressive V-profile bone-anchoring helical threads
  const mainThreads = new THREE.Mesh(
    createHelicalThreadGeometry({
      topY: -0.22,
      bottomY: -1.52,
      topRadius: 0.43,
      bottomRadius: 0.25,
      turns: 8.5,
      tubeRadius: 0.044,
      pointsPerTurn: 28,
    }),
    threadMat
  );
  mainThreads.castShadow = true;
  fixtureGroup.add(mainThreads);

  // Dual apical self-tapping cutting flutes
  const fluteGeo = new THREE.CapsuleGeometry(0.045, 0.36, 4, 8);
  const fluteMat = new THREE.MeshStandardMaterial({
    color: 0x3b4a59,
    roughness: 0.42,
    metalness: 0.85,
  });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const flute = new THREE.Mesh(fluteGeo, fluteMat);
    flute.position.set(Math.cos(a) * 0.24, -1.38, Math.sin(a) * 0.24);
    flute.rotation.z = Math.cos(a) * 0.18;
    flute.rotation.x = -Math.sin(a) * 0.18;
    fixtureGroup.add(flute);
  }
  group.add(fixtureGroup);

  // --- Part 6: Cutaway Alveolar Bone Crest Pedestal ---
  const boneGroup = new THREE.Group();
  if (includeBonePedestal) {
    const boneRadius = 1.18;
    const boneHeight = 1.72;
    // Half-cylinder cutaway back block (shows trabecular section around implant)
    const boneOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(boneRadius, boneRadius * 0.94, boneHeight, 36, 1, false, Math.PI, Math.PI),
      boneOuterMat
    );
    boneOuter.position.y = -1.04;
    boneOuter.receiveShadow = true;
    boneGroup.add(boneOuter);

    // Textured flat trabecular bone cross-section face with central socket recess
    const cutPlaneGeo = new THREE.PlaneGeometry(boneRadius * 2, boneHeight);
    const cutPlane = new THREE.Mesh(cutPlaneGeo, boneCutMat);
    cutPlane.position.set(0, -1.04, 0.002);
    cutPlane.receiveShadow = true;
    boneGroup.add(cutPlane);

    // Subtle thin dark cortical border rim outlining bone section
    const rimGeo = new THREE.CylinderGeometry(
      boneRadius + 0.02,
      boneRadius + 0.02,
      0.08,
      36,
      1,
      true,
      Math.PI,
      Math.PI
    );
    const rim = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: 0xf4ecdd, roughness: 0.65, side: THREE.DoubleSide }));
    rim.position.y = -0.21;
    boneGroup.add(rim);

    // Translucent front bone sleeve visible only when cutaway === false
    const frontBone = new THREE.Mesh(
      new THREE.CylinderGeometry(boneRadius, boneRadius * 0.94, boneHeight, 32, 1, false, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({
        color: 0xe6dccb,
        roughness: 0.72,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      })
    );
    frontBone.name = 'frontBoneShell';
    frontBone.position.y = -1.04;
    boneGroup.add(frontBone);
  }
  group.add(boneGroup);

  // Ground stage reticle beneath assembly
  const stageY = includeBonePedestal ? -1.94 : -1.85;
  const stage = createStageBase(stageY, 1.55, maxAnisotropy);
  group.add(stage);

  // Center the whole vertical composition nicely
  group.position.y = 0.12;

  // Smoothed state variables
  let curExplode = 0;
  let curZirc = 0;

  return {
    group,
    update(state, dt, elapsed) {
      const targetExplode = state.exploded;
      const targetZirc = state.material === 'zirconia' ? 1 : 0;

      const lambda = 9;
      curExplode = dt > 0 ? THREE.MathUtils.damp(curExplode, targetExplode, lambda, dt) : targetExplode;
      curZirc = dt > 0 ? THREE.MathUtils.damp(curZirc, targetZirc, lambda, dt) : targetZirc;

      // Exploded Y offsets
      crownGroup.position.y = 0.34 + curExplode * 1.12;
      screwGroup.position.y = 0.22 + curExplode * 0.72;
      abutmentGroup.position.y = 0.14 + curExplode * 0.32;
      gingivaGroup.position.y = -0.02 - curExplode * 0.04;
      fixtureGroup.position.y = -0.14 - curExplode * 0.24;
      boneGroup.position.y = 0 - curExplode * 0.38;

      // Subtle living levitation on unexploded hero crown when elapsed advances
      if (!includeBonePedestal) {
        const floatY = Math.sin(elapsed * 1.4) * 0.025 * (1 - curExplode * 0.5);
        crownGroup.position.y += floatY;
      }

      // Cutaway toggles
      gingivaFull.visible = !state.cutaway;
      gingivaCut.visible = state.cutaway;
      const frontShell = boneGroup.getObjectByName('frontBoneShell');
      if (frontShell) {
        frontShell.visible = !state.cutaway;
      }

      // Smooth PBR transition: Grade-5 Titanium <-> Monolithic Metal-Free Zirconia
      _colorTarget.copy(titaniumColor).lerp(zirconiaFixtureColor, curZirc);
      fixtureMat.color.copy(_colorTarget);
      fixtureMat.metalness = THREE.MathUtils.lerp(0.92, 0.02, curZirc);
      fixtureMat.roughness = THREE.MathUtils.lerp(0.24, 0.15, curZirc);
      fixtureMat.clearcoat = THREE.MathUtils.lerp(0.15, 0.9, curZirc);

      threadMat.color.setHex(0xd0d8e0).lerp(zirconiaFixtureColor, curZirc);
      threadMat.metalness = THREE.MathUtils.lerp(0.95, 0.02, curZirc);
      threadMat.roughness = THREE.MathUtils.lerp(0.18, 0.16, curZirc);

      abutmentMat.color.copy(goldCollarColor).lerp(zirconiaFixtureColor, curZirc);
      abutmentMat.metalness = THREE.MathUtils.lerp(0.9, 0.02, curZirc);
      abutmentMat.roughness = THREE.MathUtils.lerp(0.2, 0.14, curZirc);
      abutmentMat.clearcoat = THREE.MathUtils.lerp(0.2, 0.92, curZirc);

      const stillMoving =
        Math.abs(curExplode - targetExplode) > 0.002 ||
        Math.abs(curZirc - targetZirc) > 0.002;
      return stillMoving;
    },
  };
}

/**
 * 2. Root Canal Treatment (RCT) 4-Stage Sagittal Cutaway Molar (Tab B)
 */
export function buildRctAssembly(options: {
  maxAnisotropy: number;
}): BuiltRctAssembly {
  const { maxAnisotropy } = options;
  const group = new THREE.Group();

  const enamelTex = createEnamelGradientTexture();
  const dentinTex = createDentinTexture();

  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbfcfe,
    map: enamelTex,
    roughness: 0.14,
    metalness: 0.0,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });

  const dentinMat = new THREE.MeshStandardMaterial({
    map: dentinTex,
    color: 0xf2e0b6,
    roughness: 0.62,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const rootOuterMat = new THREE.MeshStandardMaterial({
    color: 0xe6d4a8,
    roughness: 0.52,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const infectedPulpMat = new THREE.MeshStandardMaterial({
    color: 0xc82838,
    emissive: 0x520912,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });

  const emptyCanalMat = new THREE.MeshStandardMaterial({
    color: 0x47392b,
    roughness: 0.85,
  });

  const guttaPerchaMat = new THREE.MeshPhysicalMaterial({
    color: 0xf27983,
    roughness: 0.28,
    metalness: 0.0,
    clearcoat: 0.55,
  });

  const compositeCoreMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf6f4,
    roughness: 0.25,
    clearcoat: 0.6,
  });

  const finalCrownMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: enamelTex,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const cariesMat = new THREE.MeshStandardMaterial({
    color: 0x3a2314,
    roughness: 0.92,
  });

  const nitiFileMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5ef,
    roughness: 0.16,
    metalness: 0.95,
  });

  // Back half outer enamel shell (sagittal cutaway facing +Z)
  const toothBody = new THREE.Group();
  const outerEnamel = new THREE.Mesh(createMolarCrownGeometry(1.06, 1.32, true), enamelMat);
  outerEnamel.position.y = 0.02;
  toothBody.add(outerEnamel);

  // Inner dentin half-molar slightly smaller for crisp enamel border rim
  const innerDentin = new THREE.Mesh(createMolarCrownGeometry(0.9, 1.08, true), dentinMat);
  innerDentin.position.set(0, 0.02, 0.008);
  toothBody.add(innerDentin);

  // Enamel cutaway cross-section flat cap face (drawn with ShapeGeometry for razor-sharp outline)
  const enamelFaceShape = new THREE.Shape();
  enamelFaceShape.moveTo(-0.76, 0.04);
  enamelFaceShape.quadraticCurveTo(-1.12, 0.56, -0.94, 1.15);
  enamelFaceShape.quadraticCurveTo(-0.56, 1.36, -0.24, 1.12);
  enamelFaceShape.quadraticCurveTo(0.0, 0.96, 0.24, 1.12);
  enamelFaceShape.quadraticCurveTo(0.56, 1.36, 0.94, 1.15);
  enamelFaceShape.quadraticCurveTo(1.12, 0.56, 0.76, 0.04);
  enamelFaceShape.closePath();

  const enamelFace = new THREE.Mesh(
    new THREE.ShapeGeometry(enamelFaceShape, 32),
    new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.22, side: THREE.DoubleSide })
  );
  enamelFace.position.z = 0.01;
  toothBody.add(enamelFace);

  // Dentin cutaway cross-section + twin roots flat silhouette
  const dentinShape = new THREE.Shape();
  dentinShape.moveTo(-0.62, 0.02);
  dentinShape.quadraticCurveTo(-0.92, 0.48, -0.76, 0.96);
  dentinShape.quadraticCurveTo(-0.44, 1.12, -0.18, 0.93);
  dentinShape.quadraticCurveTo(0.0, 0.84, 0.18, 0.93);
  dentinShape.quadraticCurveTo(0.44, 1.12, 0.76, 0.96);
  dentinShape.quadraticCurveTo(0.92, 0.48, 0.62, 0.02);
  // Distal right root outer edge
  dentinShape.quadraticCurveTo(0.68, -0.78, 0.48, -1.56);
  dentinShape.quadraticCurveTo(0.36, -1.66, 0.26, -1.5);
  // Furcation arch between roots
  dentinShape.quadraticCurveTo(0.14, -0.74, 0.0, -0.44);
  dentinShape.quadraticCurveTo(-0.14, -0.74, -0.26, -1.5);
  // Mesial left root outer edge
  dentinShape.quadraticCurveTo(-0.36, -1.66, -0.48, -1.56);
  dentinShape.quadraticCurveTo(-0.68, -0.78, -0.62, 0.02);

  const dentinFace = new THREE.Mesh(new THREE.ShapeGeometry(dentinShape, 32), dentinMat);
  dentinFace.position.z = 0.022;
  toothBody.add(dentinFace);

  // Back 3D volumetric twin bifurcated roots (mesial & distal)
  const buildHalfRoot = (dir: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.34, 0.08, -0.18),
      new THREE.Vector3(dir * 0.44, -0.62, -0.16),
      new THREE.Vector3(dir * 0.38, -1.48, -0.1),
    ]);
    const rGeo = new THREE.TubeGeometry(curve, 24, 0.29, 18, false);
    const p = rGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const t = THREE.MathUtils.clamp((0.08 - y) / 1.56, 0, 1);
      const center = curve.getPoint(t);
      const scale = THREE.MathUtils.lerp(1.15, 0.38, t);
      const nx = center.x + (p.getX(i) - center.x) * scale;
      const nz = Math.min(0.015, center.z + (p.getZ(i) - center.z) * scale);
      p.setXYZ(i, nx, y, nz);
    }
    rGeo.computeVertexNormals();
    return new THREE.Mesh(rGeo, rootOuterMat);
  };
  toothBody.add(buildHalfRoot(-1), buildHalfRoot(1));

  // Curved mesial & distal canal paths sitting cleanly proud of the dentin plane (z = 0.04)
  const leftCanalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.42, 0.045),
    new THREE.Vector3(-0.38, -0.12, 0.045),
    new THREE.Vector3(-0.44, -0.78, 0.045),
    new THREE.Vector3(-0.37, -1.48, 0.045),
  ]);
  const rightCanalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.42, 0.045),
    new THREE.Vector3(0.38, -0.12, 0.045),
    new THREE.Vector3(0.44, -0.78, 0.045),
    new THREE.Vector3(0.37, -1.48, 0.045),
  ]);

  const buildTaperedCanal = (curve: THREE.CatmullRomCurve3, topR: number, botR: number, mat: THREE.Material) => {
    const geo = new THREE.TubeGeometry(curve, 28, topR, 14, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp((0.42 - y) / 1.9, 0, 1);
      const c = curve.getPoint(t);
      const s = THREE.MathUtils.lerp(1, botR / topR, t);
      pos.setXYZ(i, c.x + (pos.getX(i) - c.x) * s, y, c.z + (pos.getZ(i) - c.z) * s * 0.65);
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  };

  // Hollowed root canal shadows (always underneath)
  const canalBackgroundGroup = new THREE.Group();
  canalBackgroundGroup.add(
    buildTaperedCanal(leftCanalCurve, 0.1, 0.032, emptyCanalMat),
    buildTaperedCanal(rightCanalCurve, 0.1, 0.032, emptyCanalMat)
  );
  const chamberHollow = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 20, 16),
    emptyCanalMat
  );
  chamberHollow.scale.set(1.18, 0.72, 0.16);
  chamberHollow.position.set(0, 0.44, 0.03);
  canalBackgroundGroup.add(chamberHollow);
  toothBody.add(canalBackgroundGroup);

  // Stage 0: Infected crimson pulp + occlusal caries decay + apical halo
  const infectedGroup = new THREE.Group();
  infectedGroup.add(
    buildTaperedCanal(leftCanalCurve, 0.088, 0.028, infectedPulpMat),
    buildTaperedCanal(rightCanalCurve, 0.088, 0.028, infectedPulpMat)
  );
  const pulpChamber = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), infectedPulpMat);
  pulpChamber.scale.set(1.12, 0.68, 0.22);
  pulpChamber.position.set(0, 0.45, 0.045);
  infectedGroup.add(pulpChamber);

  // Occlusal decay lesion funnel
  const cariesCone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 16), cariesMat);
  cariesCone.rotation.x = Math.PI;
  cariesCone.position.set(-0.08, 0.88, 0.06);
  infectedGroup.add(cariesCone);

  const cariesTop = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), cariesMat);
  cariesTop.scale.set(1.2, 0.5, 0.7);
  cariesTop.position.set(-0.08, 1.07, 0.04);
  infectedGroup.add(cariesTop);

  // Subtle apical inflammation glow sphere at left root tip
  const apicalLesion = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.36, depthWrite: false })
  );
  apicalLesion.position.set(-0.37, -1.56, 0.04);
  infectedGroup.add(apicalLesion);
  toothBody.add(infectedGroup);

  // Stage 1: Precision Rotary NiTi Endodontic File cleaning left canal
  const fileGroup = new THREE.Group();
  const fileHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.46, 20),
    new THREE.MeshStandardMaterial({ color: 0x00a896, roughness: 0.28, metalness: 0.55 })
  );
  fileHandle.position.set(-0.18, 1.82, 0.08);
  fileHandle.rotation.z = -0.14;
  fileGroup.add(fileHandle);

  const fileCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0x0a2540, roughness: 0.4 })
  );
  fileCollar.position.set(-0.21, 1.58, 0.08);
  fileCollar.rotation.z = -0.14;
  fileGroup.add(fileCollar);

  const fileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 1.56, 0.08),
    new THREE.Vector3(-0.29, 0.72, 0.075),
    new THREE.Vector3(-0.41, -0.22, 0.075),
    new THREE.Vector3(-0.43, -0.92, 0.075),
    new THREE.Vector3(-0.37, -1.44, 0.075),
  ]);
  const fileShaft = buildTaperedCanal(fileCurve, 0.048, 0.014, nitiFileMat);
  fileGroup.add(fileShaft);

  // Spiraling rotary flutes on file
  const fileFlutes = new THREE.Mesh(
    createHelicalThreadGeometry({
      topY: 0.55,
      bottomY: -1.36,
      topRadius: 0.055,
      bottomRadius: 0.018,
      turns: 14,
      tubeRadius: 0.011,
      pointsPerTurn: 12,
    }),
    nitiFileMat
  );
  fileFlutes.position.set(-0.39, 0, 0.075);
  fileFlutes.rotation.z = -0.05;
  fileGroup.add(fileFlutes);
  toothBody.add(fileGroup);

  // Stage 2 & 3: Warm biocompatible coral-pink Gutta-Percha obturation cones
  const guttaGroup = new THREE.Group();
  guttaGroup.add(
    buildTaperedCanal(leftCanalCurve, 0.094, 0.03, guttaPerchaMat),
    buildTaperedCanal(rightCanalCurve, 0.094, 0.03, guttaPerchaMat)
  );
  toothBody.add(guttaGroup);

  // Stage 3: Tooth-colored composite core buildup + protective zirconia crown descending
  const coreGroup = new THREE.Group();
  const coreBlock = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 16), compositeCoreMat);
  coreBlock.scale.set(1.18, 0.74, 0.24);
  coreBlock.position.set(0, 0.47, 0.05);
  coreGroup.add(coreBlock);

  const corePlug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.56, 20), compositeCoreMat);
  corePlug.position.set(0, 0.84, 0.045);
  corePlug.scale.z = 0.35;
  coreGroup.add(corePlug);
  toothBody.add(coreGroup);

  const finalCrownGroup = new THREE.Group();
  const capCrown = new THREE.Mesh(createMolarCrownGeometry(1.1, 1.18, true), finalCrownMat);
  finalCrownGroup.add(capCrown);

  // Teal marginal seal collar accent
  const sealRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.022, 10, 36, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x00a896, roughness: 0.25, metalness: 0.5 })
  );
  sealRim.rotation.x = Math.PI / 2;
  sealRim.rotation.z = Math.PI;
  sealRim.position.y = 0.05;
  finalCrownGroup.add(sealRim);
  group.add(finalCrownGroup);

  // Translucent cutaway alveolar gum cuff framing roots
  const gumCuff = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.14, 0.34, 32, 1, false, Math.PI, Math.PI),
    new THREE.MeshPhysicalMaterial({
      color: 0xd98089,
      roughness: 0.38,
      clearcoat: 0.4,
      side: THREE.DoubleSide,
    })
  );
  gumCuff.position.y = -0.14;
  toothBody.add(gumCuff);

  group.add(toothBody);
  group.add(createStageBase(-1.75, 1.5, maxAnisotropy));
  group.position.y = 0.1;

  let curCrownDrop = 0;
  let curFileLift = 0;
  let curGuttaScale = 0;

  return {
    group,
    update(state, dt, elapsed) {
      const stage = state.stage;
      infectedGroup.visible = stage === 0;
      fileGroup.visible = stage === 1;
      guttaGroup.visible = stage >= 2;
      coreGroup.visible = stage === 3;
      finalCrownGroup.visible = stage === 3;

      const targetCrownDrop = stage === 3 ? 0.24 + state.exploded * 0.95 : 1.55;
      const targetFileLift = stage === 1 ? Math.sin(elapsed * 3.2) * 0.09 + state.exploded * 0.5 : 0.8;
      const targetGutta = stage >= 2 ? 1 : 0.05;

      const lambda = 9;
      curCrownDrop = dt > 0 ? THREE.MathUtils.damp(curCrownDrop, targetCrownDrop, lambda, dt) : targetCrownDrop;
      curFileLift = dt > 0 ? THREE.MathUtils.damp(curFileLift, targetFileLift, lambda, dt) : targetFileLift;
      curGuttaScale = dt > 0 ? THREE.MathUtils.damp(curGuttaScale, targetGutta, lambda, dt) : targetGutta;

      finalCrownGroup.position.y = curCrownDrop;
      fileGroup.position.y = curFileLift;
      guttaGroup.scale.y = curGuttaScale;

      if (stage === 0) {
        apicalLesion.scale.setScalar(1 + Math.sin(elapsed * 2.5) * 0.08);
      }

      return (
        Math.abs(curCrownDrop - targetCrownDrop) > 0.004 ||
        Math.abs(curGuttaScale - targetGutta) > 0.004 ||
        stage === 1
      );
    },
  };
}

/**
 * 3. Pediatric Dentistry (Kids Care) 5-Mode Interactive 3D Suite (Tab C)
 */
export function buildPediatricAssembly(options: {
  maxAnisotropy: number;
  isSoftwareGl: boolean;
}): BuiltPediatricAssembly {
  const { maxAnisotropy, isSoftwareGl } = options;
  const group = new THREE.Group();

  const enamelTex = createEnamelGradientTexture();
  const babyToothMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: enamelTex,
    roughness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  const steelCrownMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce4ec,
    roughness: 0.1,
    metalness: 0.97,
    clearcoat: 0.65,
    anisotropy: isSoftwareGl ? 0 : 0.65,
  });

  const whiteZirconiaMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const gumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3949c,
    roughness: 0.36,
    clearcoat: 0.45,
  });

  const rootMat = new THREE.MeshStandardMaterial({
    color: 0xefe3c8,
    roughness: 0.48,
  });

  const wireMat = new THREE.MeshPhysicalMaterial({
    color: 0xd7e1ea,
    roughness: 0.14,
    metalness: 0.96,
  });

  // --- Mode 1: Stainless Steel Crown (SSC) over Primary Molar ---
  const sscGroup = new THREE.Group();
  const sscBaseMolar = new THREE.Mesh(createMolarCrownGeometry(0.76, 0.88, false), rootMat);
  sscBaseMolar.position.y = -0.15;
  sscGroup.add(sscBaseMolar);

  const sscRoots = [-0.36, 0.36].map((rx) => {
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 18), rootMat);
    r.rotation.x = Math.PI;
    r.rotation.z = rx * 0.42;
    r.position.set(rx * 1.15, -0.58, 0);
    return r;
  });
  sscGroup.add(...sscRoots);

  const sscCap = new THREE.Mesh(createMolarCrownGeometry(0.86, 1.02, false), steelCrownMat);
  sscCap.name = 'cap';
  sscCap.position.y = -0.14;
  sscGroup.add(sscCap);

  const sscGum = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.24, 0.44, 36), gumMat);
  sscGum.position.y = -0.44;
  sscGroup.add(sscGum);
  group.add(sscGroup);

  // --- Mode 2: All-White Pediatric Zirconia Crowns (Front Smile Pair) ---
  const zircGroup = new THREE.Group();
  const zircGum = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.56, 0.92), gumMat);
  zircGum.position.y = -0.58;
  // Soft rounded gingival ridge
  const zircRidge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.46, 1.75, 12, 24),
    gumMat
  );
  zircRidge.rotation.z = Math.PI / 2;
  zircRidge.position.y = -0.46;
  zircGroup.add(zircRidge);
  zircGum.visible = false;

  const zircCaps: THREE.Object3D[] = [];
  [-0.44, 0.44].forEach((tx, idx) => {
    const prepTooth = new THREE.Mesh(
      createAnteriorToothGeometry(0.58, 0.92, 0.36, false),
      rootMat
    );
    prepTooth.position.set(tx, -0.26, 0);
    zircGroup.add(prepTooth);

    const zCap = new THREE.Mesh(
      createAnteriorToothGeometry(0.76, 1.18, 0.48, false),
      whiteZirconiaMat
    );
    zCap.position.set(tx, -0.32, 0.01);
    zCap.rotation.y = idx === 0 ? 0.08 : -0.08;
    zircGroup.add(zCap);
    zircCaps.push(zCap);
  });

  // Adjacent lateral baby incisors for natural context
  [-1.08, 1.08].forEach((tx, idx) => {
    const lat = new THREE.Mesh(
      createAnteriorToothGeometry(0.52, 0.94, 0.38, false),
      babyToothMat
    );
    lat.position.set(tx, -0.34, -0.14);
    lat.rotation.y = idx === 0 ? 0.28 : -0.28;
    zircGroup.add(lat);
  });
  group.add(zircGroup);

  // --- Mode 3: Fluoride Shield Varnish Treatment ---
  const fluorideGroup = new THREE.Group();
  const fTooth = new THREE.Mesh(createMolarCrownGeometry(0.84, 1.12, false), babyToothMat);
  fTooth.position.y = -0.16;
  fluorideGroup.add(fTooth);

  const fShieldMat = new THREE.MeshPhysicalMaterial({
    color: 0x00c2ad,
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.36,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const fShield = new THREE.Mesh(createMolarCrownGeometry(0.95, 1.24, false), fShieldMat);
  fShield.name = 'shield';
  fShield.position.y = -0.2;
  fluorideGroup.add(fShield);

  // Mineral remineralization crystal hexagons orbiting the enamel
  const crystalGroup = new THREE.Group();
  const crystalGeo = new THREE.OctahedronGeometry(0.085, 0);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x5eead4,
    emissive: 0x00665c,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1,
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1.26 + (i % 2) * 0.14;
    const c = new THREE.Mesh(crystalGeo, crystalMat);
    c.position.set(Math.cos(a) * r, 0.08 + Math.sin(i * 1.9) * 0.42, Math.sin(a) * r);
    c.rotation.set(i * 0.5, i * 0.7, 0);
    crystalGroup.add(c);
  }
  fluorideGroup.add(crystalGroup);

  const fGum = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.24, 0.42, 36), gumMat);
  fGum.position.y = -0.42;
  fluorideGroup.add(fGum);
  group.add(fluorideGroup);

  // --- Mode 4: Band & Loop Space Maintainer + Erupting Permanent Bud ---
  const spaceGroup = new THREE.Group();
  const jawBase = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.56, 2.35, 12, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0xe3949c,
      roughness: 0.38,
      transparent: true,
      opacity: 0.78,
    })
  );
  jawBase.rotation.z = Math.PI / 2;
  jawBase.position.y = -0.58;
  spaceGroup.add(jawBase);

  // Anchor back molar (right)
  const anchorMolar = new THREE.Mesh(createMolarCrownGeometry(0.54, 0.78, false), babyToothMat);
  anchorMolar.position.set(0.95, -0.22, 0);
  spaceGroup.add(anchorMolar);

  // Adjacent front premolar/canine (left)
  const frontTooth = new THREE.Mesh(createMolarCrownGeometry(0.46, 0.74, false), babyToothMat);
  frontTooth.position.set(-0.98, -0.22, 0);
  spaceGroup.add(frontTooth);

  // Erupting permanent tooth bud rising smoothly in the preserved center gap!
  const permBud = new THREE.Mesh(createMolarCrownGeometry(0.42, 0.62, false), whiteZirconiaMat);
  permBud.position.set(0, -0.68, 0);
  spaceGroup.add(permBud);

  // Stainless steel fitted band + precision horizontal wire loop
  const applianceUnit = new THREE.Group();
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.585, 0.555, 0.34, 32, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xdce4ec,
      roughness: 0.14,
      metalness: 0.96,
      side: THREE.DoubleSide,
    })
  );
  band.position.set(0.95, 0.14, 0);
  applianceUnit.add(band);

  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.44, 0.14, 0.32),
    new THREE.Vector3(-0.22, 0.12, 0.36),
    new THREE.Vector3(-0.52, 0.14, 0.18),
    new THREE.Vector3(-0.54, 0.14, 0.0),
    new THREE.Vector3(-0.52, 0.14, -0.18),
    new THREE.Vector3(-0.22, 0.12, -0.36),
    new THREE.Vector3(0.44, 0.14, -0.32),
  ]);
  const wireLoop = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 44, 0.055, 12, false), wireMat);
  applianceUnit.add(wireLoop);

  // Teal clinical indicator solder joints
  [-0.31, 0.31].forEach((sz) => {
    const solder = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x00a896, roughness: 0.28, metalness: 0.85 })
    );
    solder.position.set(0.46, 0.14, sz);
    applianceUnit.add(solder);
  });
  spaceGroup.add(applianceUnit);
  group.add(spaceGroup);

  // --- Mode 5: Thumb-Sucking Habit Appliance (Palatal Crib) ---
  const habitGroup = new THREE.Group();
  // U-shaped upper palatal arch base
  const archPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * Math.PI;
    archPts.push(new THREE.Vector3(Math.cos(t) * 1.18, -0.25, -Math.sin(t) * 1.15 + 0.35));
  }
  const archCurve = new THREE.CatmullRomCurve3(archPts);
  const palateRidge = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 36, 0.32, 16, false), gumMat);
  habitGroup.add(palateRidge);

  // Upper teeth along horseshoe arch
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const angle = t * Math.PI;
    const tx = Math.cos(angle) * 1.18;
    const tz = -Math.sin(angle) * 1.15 + 0.35;
    const isMolar = i === 0 || i === 7;
    const tooth = new THREE.Mesh(
      isMolar
        ? createMolarCrownGeometry(0.32, 0.52, false)
        : createAnteriorToothGeometry(0.34, 0.54, 0.24, i === 1 || i === 6),
      babyToothMat
    );
    tooth.position.set(tx, -0.04, tz);
    tooth.rotation.y = Math.PI / 2 - angle;
    habitGroup.add(tooth);
  }

  // Palatal crib wire appliance (bands + palatal arch wire + 4 rounded protective loops)
  const cribUnit = new THREE.Group();
  [-1.16, 1.16].forEach((bx) => {
    const mBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.33, 0.24, 24, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xdce4ec,
        roughness: 0.14,
        metalness: 0.96,
        side: THREE.DoubleSide,
      })
    );
    mBand.position.set(bx, 0.2, 0.14);
    cribUnit.add(mBand);
  });

  const mainPalatalWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92, 0.2, 0.12),
    new THREE.Vector3(-0.75, 0.18, -0.28),
    new THREE.Vector3(-0.38, 0.22, -0.52),
    new THREE.Vector3(0, 0.24, -0.58),
    new THREE.Vector3(0.38, 0.22, -0.52),
    new THREE.Vector3(0.75, 0.18, -0.28),
    new THREE.Vector3(0.92, 0.2, 0.12),
  ]);
  cribUnit.add(new THREE.Mesh(new THREE.TubeGeometry(mainPalatalWire, 36, 0.048, 12, false), wireMat));

  // 4 gentle vertical crib loops deterring thumb contact
  [-0.36, -0.12, 0.12, 0.36].forEach((lx) => {
    const zOff = -0.56 + Math.abs(lx) * 0.22;
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.032, 10, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x00a896, roughness: 0.2, metalness: 0.85 })
    );
    loop.scale.set(0.75, 2.0, 1);
    loop.position.set(lx, 0.44, zOff);
    loop.rotation.x = 0.22;
    cribUnit.add(loop);
  });
  habitGroup.add(cribUnit);
  // Tilt upper arch gently toward viewer so palatal crib is immediately readable
  habitGroup.rotation.x = 0.42;
  habitGroup.position.y = -0.05;
  group.add(habitGroup);

  group.add(createStageBase(-1.18, 1.65, maxAnisotropy));
  group.position.y = 0.12;

  let curExplode = 0;

  return {
    group,
    update(state, dt, elapsed) {
      sscGroup.visible = state.mode === 'ssc';
      zircGroup.visible = state.mode === 'zirconia_kids';
      fluorideGroup.visible = state.mode === 'fluoride';
      spaceGroup.visible = state.mode === 'space_maintainer';
      habitGroup.visible = state.mode === 'habit_appliance';

      curExplode =
        dt > 0 ? THREE.MathUtils.damp(curExplode, state.exploded, 9, dt) : state.exploded;

      // Mode-specific exploded inspection motion
      sscCap.position.y = -0.14 + curExplode * 0.92;
      zircCaps.forEach((cap) => {
        cap.position.y = -0.32 + curExplode * 0.78;
      });
      fShield.scale.setScalar(1 + curExplode * 0.22);
      crystalGroup.rotation.y = elapsed * 0.45;
      applianceUnit.position.y = curExplode * 0.78;
      permBud.position.y = -0.68 + curExplode * 0.48;
      cribUnit.position.y = curExplode * 0.68;

      return Math.abs(curExplode - state.exploded) > 0.002 || state.mode === 'fluoride';
    },
  };
}

/**
 * 4. 6-Tooth Maxillary Orthodontic Arch (Metal / Ceramic / Clear Aligner + Live Alignment) (Tab D)
 */
export function buildOrthoAssembly(options: {
  maxAnisotropy: number;
  isSoftwareGl: boolean;
}): BuiltOrthoAssembly {
  const { maxAnisotropy, isSoftwareGl } = options;
  const group = new THREE.Group();

  const enamelTex = createEnamelGradientTexture();
  const toothMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: enamelTex,
    roughness: 0.12,
    metalness: 0.0,
    clearcoat: 0.96,
    clearcoatRoughness: 0.05,
  });

  const gumMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc838d,
    roughness: 0.34,
    clearcoat: 0.5,
  });

  const metalBracketMat = new THREE.MeshPhysicalMaterial({
    color: 0xd5dfe8,
    roughness: 0.14,
    metalness: 0.96,
    anisotropy: isSoftwareGl ? 0 : 0.75,
  });

  const ceramicBracketMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf8f2,
    roughness: 0.12,
    metalness: 0.0,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.9,
  });

  const ligatureMat = new THREE.MeshStandardMaterial({
    color: 0x00a896,
    roughness: 0.38,
    metalness: 0.1,
  });

  const ceramicLigatureMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    roughness: 0.35,
  });

  const wireMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.1,
    metalness: 0.97,
  });

  // Sculpted curved maxillary gingival arch base
  const gumPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 28; i++) {
    const u = (i / 28) * 2 - 1; // -1..1
    const angle = u * 1.15;
    gumPts.push(new THREE.Vector3(Math.sin(angle) * 1.95, -0.52, Math.cos(angle) * 1.18 - 0.9));
  }
  const gumCurve = new THREE.CatmullRomCurve3(gumPts);
  const gumMesh = new THREE.Mesh(new THREE.TubeGeometry(gumCurve, 44, 0.44, 18, false), gumMat);
  gumMesh.scale.set(1, 0.92, 0.95);
  group.add(gumMesh);

  // 6 sculpted anterior teeth: Canine, Lateral, Central, Central, Lateral, Canine
  const specs = [
    { u: -0.82, w: 0.5, h: 0.98, d: 0.38, canine: true, crowdRotY: 0.28, crowdRotZ: -0.14, crowdZ: -0.12, crowdY: 0.08 },
    { u: -0.49, w: 0.46, h: 0.88, d: 0.34, canine: false, crowdRotY: -0.32, crowdRotZ: 0.12, crowdZ: -0.16, crowdY: -0.06 },
    { u: -0.17, w: 0.58, h: 1.0, d: 0.36, canine: false, crowdRotY: 0.22, crowdRotZ: -0.09, crowdZ: 0.09, crowdY: 0.02 },
    { u: 0.17, w: 0.58, h: 1.0, d: 0.36, canine: false, crowdRotY: -0.25, crowdRotZ: 0.1, crowdZ: 0.06, crowdY: -0.04 },
    { u: 0.49, w: 0.46, h: 0.88, d: 0.34, canine: false, crowdRotY: 0.3, crowdRotZ: -0.13, crowdZ: -0.15, crowdY: 0.07 },
    { u: 0.82, w: 0.5, h: 0.98, d: 0.38, canine: true, crowdRotY: -0.24, crowdRotZ: 0.11, crowdZ: -0.1, crowdY: -0.03 },
  ];

  interface ToothRig {
    pivot: THREE.Group;
    basePos: THREE.Vector3;
    baseRotY: number;
    bracketMatRef: THREE.Mesh;
    wingMeshes: THREE.Mesh[];
    ligature: THREE.Mesh;
    spec: (typeof specs)[number];
  }

  const toothRigs: ToothRig[] = [];
  const allBracketGroups: THREE.Group[] = [];

  specs.forEach((spec) => {
    const angle = spec.u * 1.06;
    const bx = Math.sin(angle) * 1.88;
    const bz = Math.cos(angle) * 1.15 - 0.88;
    const by = -0.34;

    const pivot = new THREE.Group();
    pivot.position.set(bx, by, bz);
    pivot.rotation.y = angle;

    const toothMesh = new THREE.Mesh(
      createAnteriorToothGeometry(spec.w, spec.h, spec.d, spec.canine),
      toothMat
    );
    toothMesh.castShadow = true;
    toothMesh.receiveShadow = true;
    pivot.add(toothMesh);

    // Individual twin orthodontic bracket mounted on labial (+Z) face
    const bGroup = new THREE.Group();
    bGroup.position.set(0, spec.h * 0.48, spec.d * 0.51);

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.19, 0.06), metalBracketMat);
    bGroup.add(basePlate);

    const wings: THREE.Mesh[] = [];
    [
      [-0.065, 0.055],
      [0.065, 0.055],
      [-0.065, -0.055],
      [0.065, -0.055],
    ].forEach(([wx, wy]) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.058, 0.095), metalBracketMat);
      wing.position.set(wx, wy, 0.028);
      bGroup.add(wing);
      wings.push(wing);
    });

    // Elastomeric ligature tie ring
    const lig = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.017, 8, 20), ligatureMat);
    lig.position.z = 0.032;
    bGroup.add(lig);

    pivot.add(bGroup);
    allBracketGroups.push(bGroup);
    group.add(pivot);

    toothRigs.push({
      pivot,
      basePos: new THREE.Vector3(bx, by, bz),
      baseRotY: angle,
      bracketMatRef: basePlate,
      wingMeshes: wings,
      ligature: lig,
      spec,
    });
  });

  // Curved NiTi continuous archwire
  const wirePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const u = (i / 32) * 2 - 1;
    const angle = u * 1.05;
    wirePts.push(new THREE.Vector3(Math.sin(angle) * 2.13, 0.14, Math.cos(angle) * 1.4 - 0.88));
  }
  const archWire = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 48, 0.025, 10, false),
    wireMat
  );
  group.add(archWire);

  // Invisible Clear Aligner optical tray hovering/seating over the 6-tooth arch
  const alignerGroup = new THREE.Group();
  const alignerMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcf7f5,
    roughness: 0.04,
    metalness: 0.0,
    transmission: isSoftwareGl ? 0 : 0.88,
    thickness: 0.35,
    ior: 1.52,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 0.92,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    depthWrite: false,
  });

  const alignerRimMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.55,
  });

  specs.forEach((spec) => {
    const angle = spec.u * 1.06;
    const bx = Math.sin(angle) * 1.88;
    const bz = Math.cos(angle) * 1.15 - 0.88;
    const shell = new THREE.Mesh(
      createAnteriorToothGeometry(spec.w * 1.12, spec.h * 1.06, spec.d * 1.24, spec.canine),
      alignerMat
    );
    shell.position.set(bx, -0.34, bz);
    shell.rotation.y = angle;
    shell.renderOrder = 3;
    alignerGroup.add(shell);
  });

  // Laser-trimmed optical gingival margin edge highlight so aligner silhouette reads crisply
  const rimPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i++) {
    const u = (i / 36) * 2 - 1;
    const angle = u * 1.02;
    const scallop = Math.abs(Math.sin(u * Math.PI * 3)) * 0.07;
    rimPts.push(new THREE.Vector3(Math.sin(angle) * 2.11, -0.26 + scallop, Math.cos(angle) * 1.37 - 0.88));
  }
  const frontRim = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 48, 0.015, 8, false),
    alignerRimMat
  );
  alignerGroup.add(frontRim);
  group.add(alignerGroup);

  group.add(createStageBase(-1.12, 1.95, maxAnisotropy));
  group.position.set(0, 0.12, 0.15);

  let curAlign = 1;
  let curLift = 0.25;

  return {
    group,
    update(state, dt) {
      const isBraces = state.mode === 'metal' || state.mode === 'ceramic';
      const isCeramic = state.mode === 'ceramic';

      archWire.visible = isBraces;
      alignerGroup.visible = state.mode === 'aligner';

      allBracketGroups.forEach((bg) => {
        bg.visible = isBraces;
      });

      const activeBracketMat = isCeramic ? ceramicBracketMat : metalBracketMat;
      const activeLigMat = isCeramic ? ceramicLigatureMat : ligatureMat;

      curAlign =
        dt > 0 ? THREE.MathUtils.damp(curAlign, state.alignment, 8, dt) : state.alignment;
      const targetLift = state.mode === 'aligner' ? state.alignerLift * 0.95 : 0;
      curLift = dt > 0 ? THREE.MathUtils.damp(curLift, targetLift, 8, dt) : targetLift;

      const crowdFactor = 1 - curAlign;
      toothRigs.forEach((rig) => {
        rig.bracketMatRef.material = activeBracketMat;
        rig.wingMeshes.forEach((w) => {
          w.material = activeBracketMat;
        });
        rig.ligature.material = activeLigMat;

        rig.pivot.position.set(
          rig.basePos.x,
          rig.basePos.y + rig.spec.crowdY * crowdFactor,
          rig.basePos.z + rig.spec.crowdZ * crowdFactor
        );
        rig.pivot.rotation.set(
          0,
          rig.baseRotY + rig.spec.crowdRotY * crowdFactor,
          rig.spec.crowdRotZ * crowdFactor
        );
      });

      alignerGroup.position.y = curLift;

      return (
        Math.abs(curAlign - state.alignment) > 0.002 ||
        Math.abs(curLift - targetLift) > 0.002
      );
    },
  };
}
