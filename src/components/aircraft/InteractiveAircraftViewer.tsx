import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Pause, Play, RotateCcw } from 'lucide-react';
import { buildCommercialAircraft, createCloudTexture } from '../../lib/aircraftBuilder';
import {
  detectSoftwareGl,
  isWebGLAvailable,
  scheduleNextFrame,
  useIsMobileViewport,
  useReducedMotion,
} from '../../lib/webgl';
import { MEDIA } from '../../data/media';

type CameraPreset = 'livery' | 'cockpit' | 'wing' | 'overhead';

const PRESET_VIEWS: Record<
  CameraPreset,
  { label: string; yaw: number; pitch: number; distance: number }
> = {
  livery: { label: 'Fuselage Livery', yaw: 1.18, pitch: 0.16, distance: 12.2 },
  cockpit: { label: 'Cockpit Approach', yaw: 0.42, pitch: 0.12, distance: 11.4 },
  wing: { label: 'Wing & Turbofan', yaw: 2.15, pitch: 0.22, distance: 10.6 },
  overhead: { label: 'Plan Profile', yaw: 0.78, pitch: 0.92, distance: 14.5 },
};

const _lookAtCenter = new THREE.Vector3(0, 0, 0);

export function InteractiveAircraftViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();

  const [activePreset, setActivePreset] = useState<CameraPreset>('livery');
  const [autoCruise, setAutoCruise] = useState(!reducedMotion);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Mutable ref state so UI clicks never tear down or reset the WebGL canvas
  const controlRef = useRef({
    targetYaw: PRESET_VIEWS.livery.yaw,
    targetPitch: PRESET_VIEWS.livery.pitch,
    targetDistance: PRESET_VIEWS.livery.distance,
    currentYaw: PRESET_VIEWS.livery.yaw,
    currentPitch: PRESET_VIEWS.livery.pitch,
    currentDistance: PRESET_VIEWS.livery.distance,
    autoCruise: !reducedMotion,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    controlRef.current.autoCruise = autoCruise;
  }, [autoCruise]);

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const v = PRESET_VIEWS[preset];
    controlRef.current.targetYaw = v.yaw;
    controlRef.current.targetPitch = v.pitch;
    controlRef.current.targetDistance = v.distance;
  };

  const resetView = () => {
    applyPreset('livery');
    setAutoCruise(!reducedMotion);
  };

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglUnavailable(true);
      return;
    }

    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;

    const width = mount.clientWidth || 960;
    const height = mount.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x071a33, 0.02);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(isMobile ? 46 : 36, width / height, 0.1, 140);

    // Three-point aviation studio lighting
    const hemi = new THREE.HemisphereLight(0xa3c6eb, 0x091c36, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe4bc, 2.5);
    keyLight.position.set(12, 11, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9b566, 1.5);
    rimLight.position.set(-12, 5, -9);
    scene.add(rimLight);

    const underFill = new THREE.DirectionalLight(0x4b77aa, 0.85);
    underFill.position.set(0, -8, 6);
    scene.add(underFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const aircraft = buildCommercialAircraft(maxAniso, isMobile ? 'mobile' : 'high');
    aircraft.group.scale.setScalar(isMobile ? 0.78 : 0.96);
    scene.add(aircraft.group);

    // Subtle soft atmospheric clouds beneath the jet
    const cloudTex = createCloudTexture();
    const clouds: THREE.Sprite[] = [];
    const cloudTotal = isMobile ? 8 : 16;
    for (let i = 0; i < cloudTotal; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: i % 2 === 0 ? 0xd9c293 : 0x7c9dc4,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const s = new THREE.Sprite(mat);
      const angle = (i / cloudTotal) * Math.PI * 2;
      const dist = 7 + (i % 4) * 3.5;
      s.position.set(Math.cos(angle) * dist, -3.2 - (i % 3) * 0.8, Math.sin(angle) * dist);
      s.scale.set(9.5, 4.8, 1);
      scene.add(s);
      clouds.push(s);
    }

    // Subtle radial altitude grid ring below aircraft
    const ringGeo = new THREE.RingGeometry(4.8, 4.86, 72);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc6a45b,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const compassRing = new THREE.Mesh(ringGeo, ringMat);
    compassRing.position.y = -2.2;
    scene.add(compassRing);

    // Pointer / Touch drag handlers
    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      controlRef.current.dragging = true;
      controlRef.current.lastX = e.clientX;
      controlRef.current.lastY = e.clientY;
      dom.style.cursor = 'grabbing';
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!controlRef.current.dragging) return;
      const dx = e.clientX - controlRef.current.lastX;
      const dy = e.clientY - controlRef.current.lastY;
      controlRef.current.lastX = e.clientX;
      controlRef.current.lastY = e.clientY;
      controlRef.current.targetYaw -= dx * 0.0075;
      controlRef.current.targetPitch = THREE.MathUtils.clamp(
        controlRef.current.targetPitch + dy * 0.0055,
        -0.38,
        1.15,
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      controlRef.current.dragging = false;
      dom.style.cursor = 'grab';
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }
    };

    // Subtle scroll-based yaw influence while section is visible
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const deltaY = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (!controlRef.current.dragging && !reducedMotion) {
        controlRef.current.targetYaw += deltaY * 0.00055;
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('scroll', onScroll, { passive: true });

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 960;
      const h = mount.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let timerId = 0;
    let isTimeout = false;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const ctrl = controlRef.current;

      if (ctrl.autoCruise && !ctrl.dragging && !reducedMotion) {
        ctrl.targetYaw += dt * 0.16;
      }

      ctrl.currentYaw = THREE.MathUtils.damp(ctrl.currentYaw, ctrl.targetYaw, 5.5, dt);
      ctrl.currentPitch = THREE.MathUtils.damp(ctrl.currentPitch, ctrl.targetPitch, 5.5, dt);
      ctrl.currentDistance = THREE.MathUtils.damp(
        ctrl.currentDistance,
        ctrl.targetDistance,
        5.0,
        dt,
      );

      const cosPitch = Math.cos(ctrl.currentPitch);
      camera.position.set(
        Math.sin(ctrl.currentYaw) * cosPitch * ctrl.currentDistance,
        Math.sin(ctrl.currentPitch) * ctrl.currentDistance + 0.35,
        Math.cos(ctrl.currentYaw) * cosPitch * ctrl.currentDistance,
      );
      camera.lookAt(_lookAtCenter);

      if (!reducedMotion) {
        aircraft.group.position.y = Math.sin(elapsed * 1.1) * 0.12;
        aircraft.group.rotation.z = Math.sin(elapsed * 0.75) * 0.035;
        for (const fan of aircraft.fanBlades) {
          fan.rotation.z += dt * 14;
        }
      }

      renderer.render(scene, camera);

      scheduleNextFrame(renderer, isSoftwareGl, tick, (id, timeout) => {
        timerId = id;
        isTimeout = timeout;
      });
    };

    tick();

    return () => {
      disposed = true;
      if (isTimeout) window.clearTimeout(timerId);
      else window.cancelAnimationFrame(timerId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      aircraft.dispose();
      cloudTex.dispose();
      clouds.forEach((s) => s.material.dispose());
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (dom.parentNode === mount) {
        mount.removeChild(dom);
      }
    };
  }, [isMobile, reducedMotion]);

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] overflow-hidden rounded-xl border border-[#C6A45B]/25 bg-[#051428]">
      {/* Subtle studio radial backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(24,59,91,0.58) 0%, rgba(7,26,51,0.92) 62%, #041021 100%)',
        }}
      />

      {/* Minimal top-left orientation caption */}
      <div className="absolute top-4 left-5 z-10 pointer-events-none">
        <p className="text-xs font-medium tracking-wider text-[#E5CD96]">
          Interactive 3D Aircraft · Drag to Inspect Livery
        </p>
      </div>

      {/* Dedicated 3D canvas or graceful static fallback */}
      {webglUnavailable ? (
        <div className="relative h-full w-full">
          <img
            src={MEDIA.heroBackdrop}
            alt="Ave Maria Aviation Academy commercial airliner showcase"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071A33] via-transparent to-transparent" />
        </div>
      ) : (
        <div ref={mountRef} className="relative z-[2] h-full w-full touch-none" />
      )}

      {/* Single Unified Collapsible Bottom Control Dock (solid rgba surface, zero backdrop-filter over WebGL) */}
      {!webglUnavailable && (
        <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 w-[min(92%,740px)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            className="mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-[#C6A45B]/30 bg-[#071A33]/95 px-3 py-1 text-xs font-medium text-[#E5CD96] hover:border-[#C6A45B] transition-colors whitespace-nowrap"
            aria-expanded={dockOpen}
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          {dockOpen && (
            <div className="w-full rounded-lg border border-[#C6A45B]/30 bg-[#071A33]/95 px-3 py-2.5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(Object.keys(PRESET_VIEWS) as CameraPreset[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyPreset(key)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        activePreset === key
                          ? 'bg-[#C6A45B] text-[#071A33]'
                          : 'bg-[#0E2747] text-[#F5F6F8] hover:bg-[#183B5B]'
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>{PRESET_VIEWS[key].label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoCruise((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#C6A45B]/35 bg-[#0E2747] px-3 py-1.5 text-xs font-medium text-[#F5F6F8] hover:border-[#C6A45B] transition-colors whitespace-nowrap shrink-0"
                    aria-label={autoCruise ? 'Pause rotation' : 'Resume rotation'}
                  >
                    {autoCruise ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{autoCruise ? 'Pause' : 'Rotate'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetView}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#C6A45B]/35 bg-[#0E2747] px-3 py-1.5 text-xs font-medium text-[#F5F6F8] hover:border-[#C6A45B] transition-colors whitespace-nowrap shrink-0"
                    aria-label="Reset camera view"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
