import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

/**
 * Detect software WebGL rasterizers (SwiftShader, llvmpipe, WARP) from the GPU renderer string.
 * Used strictly for rendering cost parameters (DPR, AA, shadows, transmission, frame pacing).
 */
export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function checkWebGlAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a procedural radial soft contact shadow texture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(3, 12, 24, 0.58)');
  grad.addColorStop(0.45, 'rgba(3, 12, 24, 0.25)');
  grad.addColorStop(0.75, 'rgba(3, 12, 24, 0.06)');
  grad.addColorStop(1, 'rgba(3, 12, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a subtle precision turntable reticle texture for clinical specimen stages.
 */
export function createReticleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Subtle radial plate glow
  const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
  bg.addColorStop(0, 'rgba(0, 168, 150, 0.08)');
  bg.addColorStop(0.65, 'rgba(255, 255, 255, 0.025)');
  bg.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Concentric fine rings
  const radii = [110, 175, 224];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 1 ? 'rgba(0, 168, 150, 0.28)' : 'rgba(226, 232, 240, 0.14)';
    ctx.lineWidth = idx === 1 ? 1.5 : 1;
    ctx.stroke();
  });

  // Degree graduation ticks
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const inner = isMajor ? 210 : 217;
    const outer = 224;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.strokeStyle = isMajor
      ? 'rgba(0, 168, 150, 0.42)'
      : 'rgba(226, 232, 240, 0.18)';
    ctx.lineWidth = isMajor ? 1.5 : 1;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

/**
 * Generates a realistic trabecular alveolar bone cross-section texture.
 */
export function createBoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d9ccb8';
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random porous trabeculae
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.6 + rand() * 5.2;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.65 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2);
    const tone = rand();
    if (tone > 0.35) {
      ctx.fillStyle = `rgba(148, 126, 102, ${0.18 + rand() * 0.28})`;
    } else {
      ctx.fillStyle = `rgba(244, 236, 222, ${0.25 + rand() * 0.25})`;
    }
    ctx.fill();
  }

  // Cortical subtle horizontal rim shading
  const rim = ctx.createLinearGradient(0, 0, 0, size);
  rim.addColorStop(0, 'rgba(245, 238, 226, 0.55)');
  rim.addColorStop(0.14, 'rgba(245, 238, 226, 0)');
  rim.addColorStop(0.86, 'rgba(120, 98, 76, 0)');
  rim.addColorStop(1, 'rgba(120, 98, 76, 0.3)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  return tex;
}

/**
 * Generates brushed metallic linear micro-roughness texture (linear space).
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const v = Math.floor(104 + rand() * 52);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/**
 * Generates subtle porcelain/enamel striae & warm cervical-to-incisal vertical gradient.
 */
export function createEnamelGradientTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#fbfcff'); // Incisal / cusp brightness
  grad.addColorStop(0.35, '#f6f5ef'); // Natural A1 porcelain
  grad.addColorStop(0.75, '#efeadd'); // Mid-body warm ivory
  grad.addColorStop(1.0, '#e3d9c3'); // Subtle cervical warmth
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates radial dentinal tubule texture for RCT cross-section cutaway.
 */
export function createDentinTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ead8b1';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(182, 148, 92, 0.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(size * 0.5, y + Math.sin(i * 0.4) * 9, size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates an anatomically sculpted 4-cusp human molar crown geometry.
 * Height runs roughly from y = 0 (cervical margin) to y = height (occlusal cusps).
 */
export function createMolarCrownGeometry(
  radius = 0.88,
  height = 1.15,
  halfCutaway = false
): THREE.BufferGeometry {
  const segU = halfCutaway ? 36 : 64;
  const segV = 40;
  const phiLength = halfCutaway ? Math.PI : Math.PI * 2;
  const phiStart = halfCutaway ? Math.PI : 0; // Keeps back half (z <= 0) visible from +Z

  const geo = new THREE.SphereGeometry(1, segU, segV, phiStart, phiLength, 0, Math.PI);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const theta = Math.atan2(z, x);
    const rHoriz = Math.sqrt(x * x + z * z);

    // Rounded-square molar cross-section (squircle factor)
    const squircle = 1 + 0.14 * Math.cos(4 * theta + Math.PI / 4);
    // Slightly wider mesio-distally than bucco-lingually
    const aspectX = 1.08;
    const aspectZ = 0.94;

    // Cervical taper near bottom, gentle buccal bulge at mid-third
    const tNorm = (y + 1) * 0.5; // 0 bottom, 1 top
    let profileScale = 1.0;
    if (tNorm < 0.25) {
      profileScale = THREE.MathUtils.lerp(0.68, 0.94, tNorm / 0.25);
    } else if (tNorm < 0.72) {
      profileScale = 0.94 + 0.12 * Math.sin(((tNorm - 0.25) / 0.47) * Math.PI);
    } else {
      profileScale = THREE.MathUtils.lerp(0.94, 0.86, (tNorm - 0.72) / 0.28);
    }

    x = x * radius * squircle * aspectX * profileScale;
    z = z * radius * squircle * aspectZ * profileScale;

    // Map y to [0, height] and sculpt occlusal 4 cusps + central fossa & grooves
    let outY = tNorm * height;
    if (tNorm > 0.68) {
      const topBlend = THREE.MathUtils.smoothstep(tNorm, 0.68, 1.0);
      // 4 distinct cusps positioned at ±45°, ±135°
      const cuspWave = Math.cos(4 * theta + Math.PI);
      const cuspRing = Math.exp(-Math.pow((rHoriz - 0.58) / 0.28, 2));
      const cuspElevation = (0.16 + 0.14 * cuspWave) * cuspRing;
      // Central occlusal fossa dip
      const fossaDip = -0.24 * Math.exp(-Math.pow(rHoriz / 0.38, 2));
      // Developmental cross-fissures (mesiodistal & buccolingual grooves)
      const grooveFactor = Math.pow(Math.abs(Math.sin(2 * theta)), 6);
      const grooveDip = -0.055 * (1 - grooveFactor) * Math.min(1, rHoriz * 1.4);

      // Slight height asymmetry (buccal vs lingual cusp realism)
      const lingualOffset = z < 0 ? 0.03 : 0.0;
      outY = height * 0.92 + (cuspElevation + fossaDip + grooveDip + lingualOffset) * height * topBlend;
      outY = THREE.MathUtils.lerp(tNorm * height, outY, topBlend);
    } else if (tNorm < 0.08) {
      // Flat cervical margin seat
      outY = Math.max(0, outY * 0.45);
    }

    pos.setXYZ(i, x, outY, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted human anterior tooth (incisor or canine).
 * Sits cleanly from y = 0 (cervical) to y = height (incisal edge).
 */
export function createAnteriorToothGeometry(
  width = 0.56,
  height = 0.92,
  depth = 0.36,
  isCanine = false
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 32, 28);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const t = (uy + 1) * 0.5; // 0 = cervical gumline, 1 = incisal edge (facing down or up)
    // Taper width softly toward cervical neck
    const widthProfile = THREE.MathUtils.lerp(0.76, 1.0, Math.pow(t, 0.55));
    // Flatten labio-lingually toward the sharp incisal edge
    const depthProfile =
      t < 0.45
        ? THREE.MathUtils.lerp(0.82, 1.05, t / 0.45)
        : THREE.MathUtils.lerp(1.05, 0.24, Math.pow((t - 0.45) / 0.55, 1.15));

    // Gently square off lateral corners for realistic incisor look
    const sqX = Math.sign(ux) * Math.pow(Math.abs(ux), isCanine ? 0.88 : 0.72);
    const x = sqX * (width * 0.5) * widthProfile;

    // Slight labial convexity (+Z) and subtle lingual concavity (-Z)
    let z = uz * (depth * 0.5) * depthProfile;
    if (uz < 0 && t > 0.35 && t < 0.92) {
      z += 0.045 * Math.sin(((t - 0.35) / 0.57) * Math.PI) * (1 - ux * ux);
    }
    // Slight labial bow
    z += 0.03 * Math.sin(t * Math.PI);

    // Flatten incisal edge on incisors; pointed gentle cusp on canines
    let y = t * height;
    if (t > 0.82) {
      const edgeBlend = THREE.MathUtils.smoothstep(t, 0.82, 1.0);
      const targetEdge = isCanine
        ? height * (1.03 - 0.16 * Math.abs(ux))
        : height * (0.98 - 0.04 * Math.pow(Math.abs(ux), 3));
      y = THREE.MathUtils.lerp(y, targetEdge, edgeBlend * 0.85);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a realistic tapered helical screw thread wrapped around an implant body.
 */
export function createHelicalThreadGeometry(options: {
  topY: number;
  bottomY: number;
  topRadius: number;
  bottomRadius: number;
  turns: number;
  tubeRadius: number;
  pointsPerTurn?: number;
}): THREE.TubeGeometry {
  const {
    topY,
    bottomY,
    topRadius,
    bottomRadius,
    turns,
    tubeRadius,
    pointsPerTurn = 28,
  } = options;
  const totalPoints = Math.max(24, Math.floor(turns * pointsPerTurn));
  const pts: THREE.Vector3[] = [];

  for (let i = 0; i <= totalPoints; i++) {
    const t = i / totalPoints;
    const angle = t * turns * Math.PI * 2;
    const y = THREE.MathUtils.lerp(topY, bottomY, t);
    // Subtle organic apical taper curve
    const taper = Math.pow(t, 1.25);
    const r = THREE.MathUtils.lerp(topRadius, bottomRadius, taper);
    pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }

  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, totalPoints, tubeRadius, 6, false);
}

/**
 * Builds a clean rounded-edge flat stage reticle + contact shadow under any specimen.
 */
export function createStageBase(
  yPosition: number,
  radius: number,
  maxAnisotropy: number
): THREE.Group {
  const group = new THREE.Group();

  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2.35, radius * 2.35),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = yPosition + 0.005;
  group.add(shadowMesh);

  const reticleTex = createReticleTexture(maxAnisotropy);
  const reticleMat = new THREE.MeshBasicMaterial({
    map: reticleTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const reticleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2.5, radius * 2.5),
    reticleMat
  );
  reticleMesh.rotation.x = -Math.PI / 2;
  reticleMesh.position.y = yPosition;
  group.add(reticleMesh);

  return group;
}

/**
 * Recursively disposes geometries, materials, and textures attached to an Object3D subtree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const disposedTextures = new Set<THREE.Texture>();
  const disposeMat = (mat: THREE.Material) => {
    const record = mat as unknown as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      const val = record[key];
      if (val && typeof val === 'object' && 'isTexture' in val) {
        const tex = val as THREE.Texture;
        if (!disposedTextures.has(tex)) {
          disposedTextures.add(tex);
          tex.dispose();
        }
      }
    }
    mat.dispose();
  };

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(disposeMat);
      } else {
        disposeMat(mesh.material);
      }
    }
  });
}

/**
 * Software-WebGL safe pacing helper: waits for the GPU command fence to complete, then pauses 80ms.
 */
export function afterSoftwareDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        registerTimer(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        registerTimer(window.setTimeout(cb, 80));
      }
    };
    registerTimer(window.setTimeout(poll, 5));
  } else {
    registerTimer(window.setTimeout(cb, 90));
  }
}
