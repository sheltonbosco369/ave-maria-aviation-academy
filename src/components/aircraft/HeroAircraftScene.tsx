import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildCommercialAircraft, createCloudTexture } from '../../lib/aircraftBuilder';
import {
  detectSoftwareGl,
  isWebGLAvailable,
  scheduleNextFrame,
  useIsMobileViewport,
  useReducedMotion,
} from '../../lib/webgl';
import { MEDIA } from '../../data/media';

gsap.registerPlugin(ScrollTrigger);

const _targetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export function HeroAircraftScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (reducedMotion || !isWebGLAvailable()) {
      setWebglFailed(true);
      return;
    }

    const mount = containerRef.current;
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
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x091d38, 0.017);

    // Studio RoomEnvironment reflection for metallic fuselage, gold cheatline & glass
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(isMobile ? 48 : 38, width / height, 0.1, 160);
    camera.position.set(9.8, 2.7, 10.6);

    // Warm/cool aviation twilight lighting rig
    const hemiLight = new THREE.HemisphereLight(0x88b4e6, 0x0b1f3b, 1.05);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight(0xffdfb0, 2.55);
    sunKey.position.set(16, 12, 10);
    sunKey.castShadow = !isSoftwareGl;
    sunKey.shadow.mapSize.set(1024, 1024);
    sunKey.shadow.bias = -0.0005;
    sunKey.shadow.normalBias = 0.02;
    scene.add(sunKey);

    const goldRim = new THREE.DirectionalLight(0xe5c478, 1.35);
    goldRim.position.set(-14, 4, -10);
    scene.add(goldRim);

    const coolFill = new THREE.DirectionalLight(0x5282b8, 0.7);
    coolFill.position.set(-8, -5, 12);
    scene.add(coolFill);

    // Build realistic branded commercial passenger aircraft
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const aircraft = buildCommercialAircraft(maxAniso, isMobile ? 'mobile' : 'high');
    const aircraftRig = new THREE.Group();
    aircraftRig.add(aircraft.group);
    aircraftRig.scale.setScalar(isMobile ? 0.62 : 0.9);
    // Start slightly off-horizon for smooth cinematic entry
    aircraftRig.position.set(-10, -1.6, -7);
    aircraftRig.rotation.set(0.06, 0.42, -0.1);
    scene.add(aircraftRig);

    // Drifting multi-layered cloud bank
    const cloudTex = createCloudTexture();
    const cloudCount = isMobile ? 16 : 32;
    const cloudSprites: Array<{
      sprite: THREE.Sprite;
      speed: number;
      baseY: number;
      driftOffset: number;
    }> = [];

    for (let i = 0; i < cloudCount; i++) {
      const isWarmCloud = i % 3 === 0;
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: isWarmCloud ? 0xe9cfa0 : 0x9bb5d6,
        transparent: true,
        opacity: isWarmCloud ? 0.22 : 0.16,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const layerY = -4.2 - (i % 5) * 1.15 + Math.sin(i * 1.7) * 0.7;
      const spreadX = ((i * 7.3) % 44) - 22;
      const spreadZ = ((i * 11.1) % 46) - 26;
      const scale = 6.5 + (i % 5) * 2.6;
      sprite.position.set(spreadX, layerY, spreadZ);
      sprite.scale.set(scale * 1.65, scale * 0.82, 1);
      scene.add(sprite);
      cloudSprites.push({
        sprite,
        speed: 1.6 + (i % 4) * 0.55,
        baseY: layerY,
        driftOffset: i * 0.8,
      });
    }

    // Subtle golden sunlit horizon disc glow in deep distance
    const glowMat = new THREE.SpriteMaterial({
      map: cloudTex,
      color: 0xd9b266,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const horizonGlow = new THREE.Sprite(glowMat);
    horizonGlow.position.set(18, -3, -38);
    horizonGlow.scale.set(52, 22, 1);
    scene.add(horizonGlow);

    // Smooth cinematic entry + GSAP ScrollTrigger flight path
    const flightState = {
      entryProgress: 0,
      scrollProgress: 0,
    };

    const entryTween = gsap.to(flightState, {
      entryProgress: 1,
      duration: 2.3,
      ease: 'power3.out',
    });

    const scrollTrigger = ScrollTrigger.create({
      trigger: '#hero-flight-section',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.1,
      onUpdate: (self) => {
        flightState.scrollProgress = self.progress;
      },
    });

    // Subtle pointer parallax
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    setWebglReady(true);

    let disposed = false;
    let timerId = 0;
    let isTimeout = false;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pointer.smoothX = THREE.MathUtils.damp(pointer.smoothX, pointer.x, 3.5, dt);
      pointer.smoothY = THREE.MathUtils.damp(pointer.smoothY, pointer.y, 3.5, dt);

      const p = flightState.entryProgress;
      const s = flightState.scrollProgress;

      // Base right-offset hero framing so left-aligned hero typography stays 100% crisp & legible
      const restX = isMobile ? 0.3 : 2.95;
      const restY = isMobile ? 1.55 : 0.35;
      const restZ = isMobile ? -1.8 : 0.4;

      const targetX = THREE.MathUtils.lerp(-11.5, restX, p) + s * 6.2 + pointer.smoothX * 0.45;
      const targetY =
        THREE.MathUtils.lerp(-2.2, restY, p) +
        Math.sin(elapsed * 0.85) * 0.16 +
        s * 1.9 -
        pointer.smoothY * 0.28;
      const targetZ = THREE.MathUtils.lerp(-9.5, restZ, p) + s * 3.2;

      _targetPos.set(targetX, targetY, targetZ);
      aircraftRig.position.lerp(_targetPos, 1 - Math.exp(-6 * dt));

      // Realistic aerodynamic bank & pitch
      const targetPitch = -0.04 + Math.sin(elapsed * 0.65) * 0.025 - s * 0.11 + pointer.smoothY * 0.04;
      const targetYaw = 0.56 - s * 0.32 + pointer.smoothX * 0.08;
      const targetRoll = -0.14 + Math.cos(elapsed * 0.72) * 0.04 + s * 0.12 - pointer.smoothX * 0.07;

      aircraftRig.rotation.x = THREE.MathUtils.damp(aircraftRig.rotation.x, targetPitch, 4, dt);
      aircraftRig.rotation.y = THREE.MathUtils.damp(aircraftRig.rotation.y, targetYaw, 4, dt);
      aircraftRig.rotation.z = THREE.MathUtils.damp(aircraftRig.rotation.z, targetRoll, 4, dt);

      // Spin turbofan blades
      for (const fan of aircraft.fanBlades) {
        fan.rotation.z += dt * 16;
      }

      // Camera subtly follows aircraft glide
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        (isMobile ? 7.2 : 9.4) + pointer.smoothX * 0.6 + s * 1.8,
        3,
        dt,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        (isMobile ? 2.6 : 2.35) - pointer.smoothY * 0.35 + s * 0.8,
        3,
        dt,
      );
      _lookTarget.set(
        isMobile ? 0.1 : 1.05 + s * 2.2,
        isMobile ? 0.6 : 0.15 + s * 0.6,
        0,
      );
      camera.lookAt(_lookTarget);

      // Drift clouds smoothly past fuselage
      for (const c of cloudSprites) {
        c.sprite.position.z -= c.speed * dt;
        c.sprite.position.x -= c.speed * 0.42 * dt;
        c.sprite.position.y = c.baseY + Math.sin(elapsed * 0.35 + c.driftOffset) * 0.14;
        if (c.sprite.position.z < -26) {
          c.sprite.position.z = 18;
          c.sprite.position.x = ((c.driftOffset * 9.7) % 38) - 14;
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
      entryTween.kill();
      scrollTrigger.kill();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      aircraft.dispose();
      cloudTex.dispose();
      cloudSprites.forEach((c) => c.sprite.material.dispose());
      glowMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, isMobile]);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Cinematic editorial aviation fallback & atmospheric dusk horizon layer */}
      <img
        src={MEDIA.heroBackdrop}
        alt=""
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover object-center transition-opacity duration-1000 ${
          webglReady && !webglFailed ? 'opacity-45' : 'opacity-85'
        }`}
      />
      {/* Deep navy-to-gold atmospheric sky veil */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 74% 46%, rgba(198,164,91,0.14) 0%, rgba(7,26,51,0.58) 52%, rgba(4,16,33,0.92) 100%)',
        }}
      />

      {/* Dedicated isolated Three.js WebGL mount container */}
      {!webglFailed && (
        <div
          ref={containerRef}
          className="absolute inset-0 z-[2] pointer-events-none"
        />
      )}

      {/* Left-to-right readability scrim ensuring crisp headline legibility */}
      <div
        className="absolute inset-0 z-[3] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(4,16,33,0.92) 0%, rgba(7,26,51,0.78) 42%, rgba(7,26,51,0.22) 74%, rgba(7,26,51,0.35) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-40 z-[3] pointer-events-none"
        style={{
          background: 'linear-gradient(to top, #071A33 0%, rgba(7,26,51,0) 100%)',
        }}
      />
    </div>
  );
}
