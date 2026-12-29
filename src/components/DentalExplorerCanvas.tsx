import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type {
  ExplorerTabId,
  ImplantMaterialType,
  OrthoModeId,
  PediatricModeId,
  RctStageIndex,
} from '../data/clinicData';
import {
  afterSoftwareDraw,
  checkWebGlAvailable,
  detectSoftwareGl,
  disposeObject3D,
} from '../three/dentalCore';
import {
  buildImplantAssembly,
  buildOrthoAssembly,
  buildPediatricAssembly,
  buildRctAssembly,
} from '../three/dentalScenes';

interface DentalExplorerCanvasProps {
  activeTab: ExplorerTabId;
  implantMaterial: ImplantMaterialType;
  implantCutaway: boolean;
  onToggleImplantCutaway: () => void;
  rctStage: RctStageIndex;
  pediatricMode: PediatricModeId;
  orthoMode: OrthoModeId;
  orthoAlignment: number;
  onChangeOrthoAlignment: (value: number) => void;
}

const CAMERA_PRESETS: Record<
  ExplorerTabId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  implants: { pos: [2.75, 1.25, 6.45], target: [0, -0.06, 0] },
  rct: { pos: [0.35, 0.35, 4.95], target: [0, -0.05, 0] },
  pediatric: { pos: [1.6, 1.35, 4.45], target: [0, -0.05, 0] },
  ortho: { pos: [0.55, 0.72, 4.75], target: [0, 0.0, 0.1] },
};

const SPECIMEN_CAPTIONS: Record<ExplorerTabId, string> = {
  implants: 'Osseointegrated Implant Cross-Section',
  rct: 'Sagittal Molar Endodontic Cutaway',
  pediatric: 'Pediatric Dental Care Specimen',
  ortho: 'Maxillary 6-Tooth Anterior Arch',
};

const SPECIMEN_CAPTIONS_MR: Record<ExplorerTabId, string> = {
  implants: 'डेंटल इम्प्लांट क्रॉस-सेक्शन',
  rct: 'रूट कॅनाल (RCT) अंतर्गत रचना',
  pediatric: 'लहान मुलांच्या दातांचे मॉडेल',
  ortho: 'ब्रेसेस व क्लियर अलायनर्स आर्च',
};

export function DentalExplorerCanvas({
  activeTab,
  implantMaterial,
  implantCutaway,
  onToggleImplantCutaway,
  rctStage,
  pediatricMode,
  orthoMode,
  orthoAlignment,
  onChangeOrthoAlignment,
}: DentalExplorerCanvasProps) {
  const { isMarathi, tx } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState<number>(0);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);

  const propsRef = useRef({
    activeTab,
    implantMaterial,
    implantCutaway,
    rctStage,
    pediatricMode,
    orthoMode,
    orthoAlignment,
    exploded,
  });

  const requestRenderRef = useRef<(() => void) | null>(null);
  const transitionCamRef = useRef<((tab: ExplorerTabId) => void) | null>(null);

  // Reset slider softly when changing major tab
  useEffect(() => {
    setExploded(activeTab === 'ortho' && orthoMode === 'aligner' ? 0.35 : 0);
    transitionCamRef.current?.(activeTab);
  }, [activeTab]);

  // Nudge aligner lift slightly when user selects Clear Aligners so the optical tray is obvious
  useEffect(() => {
    if (activeTab === 'ortho') {
      setExploded(orthoMode === 'aligner' ? 0.38 : 0);
    }
  }, [orthoMode, activeTab]);

  useEffect(() => {
    propsRef.current = {
      activeTab,
      implantMaterial,
      implantCutaway,
      rctStage,
      pediatricMode,
      orthoMode,
      orthoAlignment,
      exploded,
    };
    requestRenderRef.current?.();
  }, [
    activeTab,
    implantMaterial,
    implantCutaway,
    rctStage,
    pediatricMode,
    orthoMode,
    orthoAlignment,
    exploded,
  ]);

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
      'Interactive 3D dental treatment explorer viewport'
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06182b);
    scene.fog = new THREE.FogExp2(0x06182b, 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 60);
    const initPreset = CAMERA_PRESETS[propsRef.current.activeTab];
    camera.position.set(...initPreset.pos);
    renderer.setSize(w, h, false);

    // Balanced 3-point warm/cool studio lighting
    scene.add(new THREE.HemisphereLight(0xe4f5fa, 0x0b1f33, 1.0));

    const key = new THREE.DirectionalLight(0xfff6ea, 2.25);
    key.position.set(4.0, 5.5, 5.8);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -3.5;
      key.shadow.camera.right = 3.5;
      key.shadow.camera.top = 3.5;
      key.shadow.camera.bottom = -3.5;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xa7ebe3, 0.9);
    fill.position.set(-4.5, 2.0, 3.5);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0x00c2ad, 1.25);
    rim.position.set(-2.0, 4.2, -5.2);
    scene.add(rim);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const implantModel = buildImplantAssembly({
      maxAnisotropy: maxAniso,
      isSoftwareGl,
      includeBonePedestal: true,
    });
    implantModel.group.scale.setScalar(0.74);
    const rctModel = buildRctAssembly({ maxAnisotropy: maxAniso });
    const pedModel = buildPediatricAssembly({ maxAnisotropy: maxAniso, isSoftwareGl });
    const orthoModel = buildOrthoAssembly({ maxAnisotropy: maxAniso, isSoftwareGl });

    scene.add(implantModel.group, rctModel.group, pedModel.group, orthoModel.group);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initPreset.target);
    controls.enablePan = false;
    controls.minDistance = 3.0;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.autoRotate = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let camTransitioning = false;
    const camGoalPos = new THREE.Vector3(...initPreset.pos);
    const camGoalTarget = new THREE.Vector3(...initPreset.target);
    let lastTime = performance.now();
    const startTime = lastTime;

    controls.addEventListener('start', () => {
      camTransitioning = false;
    });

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

    const stepAndRender = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000;
      const p = propsRef.current;

      implantModel.group.visible = p.activeTab === 'implants';
      rctModel.group.visible = p.activeTab === 'rct';
      pedModel.group.visible = p.activeTab === 'pediatric';
      orthoModel.group.visible = p.activeTab === 'ortho';

      let keepGoing = false;
      const effDt = isSoftwareGl ? 0 : dt;

      if (p.activeTab === 'implants') {
        keepGoing = implantModel.update(
          { material: p.implantMaterial, exploded: p.exploded, cutaway: p.implantCutaway },
          effDt,
          elapsed
        );
      } else if (p.activeTab === 'rct') {
        keepGoing = rctModel.update({ stage: p.rctStage, exploded: p.exploded }, effDt, elapsed);
      } else if (p.activeTab === 'pediatric') {
        keepGoing = pedModel.update(
          { mode: p.pediatricMode, exploded: p.exploded },
          effDt,
          elapsed
        );
      } else if (p.activeTab === 'ortho') {
        keepGoing = orthoModel.update(
          {
            mode: p.orthoMode,
            alignerLift: p.exploded,
            alignment: p.orthoAlignment,
          },
          effDt,
          elapsed
        );
      }

      if (camTransitioning) {
        if (isSoftwareGl || reducedMotion) {
          camera.position.copy(camGoalPos);
          controls.target.copy(camGoalTarget);
          camTransitioning = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 7, dt);
          if (
            camera.position.distanceTo(camGoalPos) < 0.02 &&
            controls.target.distanceTo(camGoalTarget) < 0.02
          ) {
            camTransitioning = false;
          } else {
            keepGoing = true;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
      return keepGoing;
    };

    const requestRender = () => {
      if (disposed) return;
      if (!isSoftwareGl && !reducedMotion) return;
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
          if (!disposed && (renderDirty || (more && !isSoftwareGl))) {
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
    transitionCamRef.current = (tab: ExplorerTabId) => {
      const preset = CAMERA_PRESETS[tab];
      camGoalPos.set(...preset.pos);
      camGoalTarget.set(...preset.target);
      camTransitioning = true;
      requestRender();
    };

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const cw = Math.max(container.clientWidth, 1);
      const ch = Math.max(container.clientHeight, 1);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch, false);
      requestRender();
    });
    resizeObserver.observe(container);

    // Sync initial frame
    stepAndRender(performance.now());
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
      disposeObject3D(implantModel.group);
      disposeObject3D(rctModel.group);
      disposeObject3D(pedModel.group);
      disposeObject3D(orthoModel.group);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const sliderLabel =
    activeTab === 'ortho'
      ? orthoMode === 'aligner'
        ? tx('Tray Lift', 'ट्रे उचला')
        : tx('Alignment', 'अलायनमेंट')
      : activeTab === 'rct'
        ? rctStage === 3
          ? tx('Crown Lift', 'कॅप उचला')
          : tx('Inspect', 'तपासा')
        : tx('Explode', 'उघडून पहा');

  const caption = isMarathi ? SPECIMEN_CAPTIONS_MR[activeTab] : SPECIMEN_CAPTIONS[activeTab];

  if (webglError) {
    return (
      <div className="relative min-h-[420px] lg:min-h-[540px] w-full rounded-2xl bg-[#06182B] border border-white/10 p-8 flex flex-col items-center justify-center text-center text-white">
        <p className={`font-display text-lg font-semibold ${isMarathi ? 'font-devanagari' : ''}`}>
          {caption}
        </p>
        <p className={`mt-2 max-w-sm text-sm text-slate-300 ${isMarathi ? 'font-devanagari' : ''}`}>
          {tx(
            'Interactive 3D rendering requires WebGL support. All clinical procedure notes remain available alongside this viewer.',
            '३D दृश्यासाठी WebGL आवश्यक आहे. उपचारांची सर्व माहिती बाजूला उपलब्ध आहे.'
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[420px] lg:min-h-[520px] w-full overflow-hidden rounded-2xl bg-[#06182B] border border-white/12 select-none">
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Top-Left minimal specimen header */}
      <div className={`pointer-events-none absolute top-4 left-4 z-10 ${isMarathi ? 'font-devanagari' : ''}`}>
        <p className="font-display text-sm font-semibold text-white">{caption}</p>
        <p className="mt-0.5 text-xs text-slate-300/80">
          {tx('Drag to rotate · Pinch or scroll to zoom', 'फिरवण्यासाठी ड्रॅग करा · झूम करा')}
        </p>
      </div>

      {/* Collapsible bottom dock */}
      <div className="absolute bottom-4 left-1/2 z-10 w-[min(94%,490px)] -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className={`mb-1.5 inline-flex items-center gap-1 rounded-md bg-[#0A2540]/96 px-2.5 py-1 text-[11px] font-medium text-slate-200 border border-white/15 hover:border-[#00A896] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isMarathi ? 'font-devanagari' : ''
          }`}
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#00A896]" />
              {tx('Hide Controls', 'नियंत्रणे लपवा')}
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#00A896]" />
              {tx('Show Controls', 'नियंत्रणे दाखवा')}
            </>
          )}
        </button>

        {dockOpen && (
          <div className={`w-full rounded-xl bg-[#0A2540]/95 border border-white/15 px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${isMarathi ? 'font-devanagari' : ''}`}>
            {activeTab === 'implants' && (
              <button
                type="button"
                onClick={onToggleImplantCutaway}
                className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  implantCutaway
                    ? 'bg-[#00A896] border-[#00A896] text-white'
                    : 'bg-transparent border-white/20 text-slate-200 hover:border-white/40'
                }`}
              >
                {implantCutaway
                  ? tx('Cross-Section: On', 'आतील रचना: चालू')
                  : tx('Cross-Section: Off', 'आतील रचना: बंद')}
              </button>
            )}

            {activeTab === 'ortho' && (
              <label className="flex flex-1 min-w-[120px] items-center gap-2 text-[11px] text-slate-200">
                <span className="whitespace-nowrap shrink-0">{tx('Arch Align', 'सरळपणा')}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(orthoAlignment * 100)}
                  onChange={(e) => onChangeOrthoAlignment(Number(e.target.value) / 100)}
                  className="clinical-slider w-full"
                  aria-label="Orthodontic alignment simulation progress"
                />
                <span className="font-mono tabular-nums text-[11px] text-slate-300 w-8 text-right">
                  {Math.round(orthoAlignment * 100)}%
                </span>
              </label>
            )}

            {(activeTab !== 'ortho' || orthoMode === 'aligner') && (
              <label className="flex flex-1 min-w-[120px] items-center gap-2 text-[11px] text-slate-200">
                <span className="whitespace-nowrap shrink-0">{sliderLabel}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(exploded * 100)}
                  onChange={(e) => setExploded(Number(e.target.value) / 100)}
                  className="clinical-slider w-full"
                  aria-label={`${sliderLabel} slider`}
                />
                <span className="font-mono tabular-nums text-[11px] text-slate-300 w-8 text-right">
                  {Math.round(exploded * 100)}%
                </span>
              </label>
            )}

            <button
              type="button"
              onClick={() => {
                setExploded(activeTab === 'ortho' && orthoMode === 'aligner' ? 0.35 : 0);
                transitionCamRef.current?.(activeTab);
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/20 text-slate-200 hover:border-[#00A896] hover:text-white transition-colors shrink-0 cursor-pointer"
              title={tx('Reset camera angle', 'कॅमेरा पूर्ववत करा')}
              aria-label="Reset 3D camera angle"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
