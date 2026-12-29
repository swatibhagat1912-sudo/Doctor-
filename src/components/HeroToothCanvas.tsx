import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { ImplantMaterialType } from '../data/clinicData';
import {
  afterSoftwareDraw,
  checkWebGlAvailable,
  detectSoftwareGl,
  disposeObject3D,
} from '../three/dentalCore';
import { buildImplantAssembly } from '../three/dentalScenes';

export function HeroToothCanvas() {
  const { isMarathi, tx } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [material, setMaterial] = useState<ImplantMaterialType>('titanium');
  const [exploded, setExploded] = useState<number>(0);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);

  const stateRef = useRef({
    material,
    exploded,
    cutaway: false,
  });
  const requestRenderRef = useRef<(() => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { material, exploded, cutaway: false };
    requestRenderRef.current?.();
  }, [material, exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!checkWebGlAvailable()) {
      setWebglError(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D dental implant and zirconia molar crown model'
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a2540);
    scene.fog = new THREE.FogExp2(0x0a2540, 0.065);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    const defaultCamPos = new THREE.Vector3(3.1, 1.45, 6.45);
    const defaultTarget = new THREE.Vector3(0, -0.05, 0);
    camera.position.copy(defaultCamPos);
    renderer.setSize(width, height, false);

    // 3-Point Warm/Cool Clinical Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xdff4f8, 0x0d2137, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.3);
    keyLight.position.set(4.5, 6.2, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -3;
      keyLight.shadow.camera.right = 3;
      keyLight.shadow.camera.top = 3;
      keyLight.shadow.camera.bottom = -3;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9be7df, 0.85);
    fillLight.position.set(-5, 2.2, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x00c2ad, 1.35);
    rimLight.position.set(-2.5, 4.0, -5.0);
    scene.add(rimLight);

    // Build 10-part anatomical dental implant specimen (scaled for clean framing)
    const assembly = buildImplantAssembly({
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl,
      includeBonePedestal: false,
    });
    assembly.group.scale.setScalar(0.72);
    scene.add(assembly.group);

    // OrbitControls with smooth drag/touch rotation
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 3.4;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.82;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl && !reducedMotion;
    controls.autoRotateSpeed = 1.0;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let resettingCam = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    controls.addEventListener('start', () => {
      resettingCam = false;
    });

    const stepAndRender = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000;

      let keepGoing = assembly.update(stateRef.current, isSoftwareGl ? 0 : dt, elapsed);

      if (resettingCam) {
        if (isSoftwareGl) {
          camera.position.copy(defaultCamPos);
          controls.target.copy(defaultTarget);
          resettingCam = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, defaultCamPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, defaultCamPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, defaultCamPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, defaultTarget.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, defaultTarget.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, defaultTarget.z, 7, dt);
          if (camera.position.distanceTo(defaultCamPos) < 0.02) {
            resettingCam = false;
          } else {
            keepGoing = true;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
      return keepGoing;
    };

    // On-demand coalesced render for software WebGL or reduced motion; smooth rAF loop on GPU
    const requestRender = () => {
      if (disposed) return;
      if (!isSoftwareGl && !reducedMotion) return; // Continuous loop handles it on real GPUs
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const more = stepAndRender(now);
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || more)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterSoftwareDraw(renderer, done, (id) => {
            timerId = id;
          });
        } else {
          done();
        }
      });
    };

    const gpuTick = (now: number) => {
      if (disposed) return;
      stepAndRender(now);
      rafId = requestAnimationFrame(gpuTick);
    };

    controls.addEventListener('change', requestRender);
    requestRenderRef.current = requestRender;
    resetCameraRef.current = () => {
      resettingCam = true;
      setExploded(0);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial synchronous setup state + kick off render
    assembly.update(stateRef.current, 0, 0);
    if (!isSoftwareGl && !reducedMotion) {
      rafId = requestAnimationFrame(gpuTick);
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposeObject3D(assembly.group);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="relative h-full min-h-[300px] w-full overflow-hidden rounded-2xl bg-[#0A2540] text-white flex flex-col items-center justify-center p-5 text-center">
        <p className={`font-display text-sm font-semibold ${isMarathi ? 'font-devanagari' : ''}`}>
          {tx('Interactive 3D Implant Model', '३D डेंटल इम्प्लांट मॉडेल')}
        </p>
        <p className={`mt-1.5 max-w-xs text-xs text-slate-300 ${isMarathi ? 'font-devanagari' : ''}`}>
          {tx(
            'WebGL is unavailable here. Explore Titanium and Zirconia specs below.',
            'या ब्राउझरमध्ये ३D दृश्य उपलब्ध नाही. खालील टायटॅनियम व झिरकोनिया माहिती पहा.'
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[310px] lg:min-h-[350px] w-full overflow-hidden rounded-2xl bg-[#0A2540] select-none">
      {/* Dedicated isolated mount ref — React never alters children inside */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Specimen Title */}
      <div className={`pointer-events-none absolute top-3.5 left-3.5 z-10 flex flex-col ${isMarathi ? 'font-devanagari' : ''}`}>
        <span className="font-display text-xs sm:text-[13px] font-semibold tracking-tight text-white">
          {material === 'titanium'
            ? tx('Grade-5 Titanium Implant', 'ग्रेड-५ टायटॅनियम इम्प्लांट')
            : tx('Monolithic Zirconia Implant', 'मोनोलिथिक झिरकोनिया इम्प्लांट')}
        </span>
        <span className="mt-0.5 text-[11px] text-slate-300/85">
          {tx('Drag 360° · Scroll to zoom', '३६०° फिरवून पहा · झूम करा')}
        </span>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 z-10 w-[min(94%,330px)] -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className={`mb-1 inline-flex items-center gap-1 rounded-md bg-[#06182B]/95 px-2 py-0.5 text-[10px] font-medium text-slate-200 border border-white/12 hover:border-[#00A896]/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isMarathi ? 'font-devanagari' : ''
          }`}
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3 w-3 text-[#00A896]" />
              {tx('Hide', 'लपवा')}
            </>
          ) : (
            <>
              <ChevronUp className="h-3 w-3 text-[#00A896]" />
              {tx('Controls', 'नियंत्रणे')}
            </>
          )}
        </button>

        {dockOpen && (
          <div className="w-full rounded-xl bg-[#06182B]/94 border border-white/12 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2">
            {/* Material switcher */}
            <div
              className={`flex items-center rounded-lg bg-[#0E2B47] p-0.5 shrink-0 ${
                isMarathi ? 'font-devanagari' : ''
              }`}
              role="group"
              aria-label="Implant material"
            >
              <button
                type="button"
                onClick={() => setMaterial('titanium')}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  material === 'titanium'
                    ? 'bg-[#00A896] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tx('Titanium', 'टायटॅनियम')}
              </button>
              <button
                type="button"
                onClick={() => setMaterial('zirconia')}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  material === 'zirconia'
                    ? 'bg-[#00A896] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tx('Zirconia', 'झिरकोनिया')}
              </button>
            </div>

            {/* Exploded assembly slider */}
            <label className={`flex flex-1 min-w-[78px] items-center gap-1.5 text-[10px] text-slate-300 ${isMarathi ? 'font-devanagari' : ''}`}>
              <span className="whitespace-nowrap shrink-0">{tx('Explode', 'उघडा')}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(exploded * 100)}
                onChange={(e) => setExploded(Number(e.target.value) / 100)}
                className="clinical-slider w-full"
                aria-label="Exploded view separation"
              />
            </label>

            {/* Camera reset */}
            <button
              type="button"
              onClick={() => resetCameraRef.current?.()}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/15 text-slate-200 hover:border-[#00A896] hover:text-white transition-colors shrink-0 cursor-pointer"
              title={tx('Reset 3D view', '३D दृश्य पूर्ववत करा')}
              aria-label="Reset 3D camera view"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
