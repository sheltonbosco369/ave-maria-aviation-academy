import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plane,
  RotateCcw,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  buildPhotorealCourseStage,
  type CourseSceneSubject,
  type CourseSceneVariant,
  type PhotorealCourseStage,
} from '../../lib/courseSceneBuilder';
import {
  detectSoftwareGl,
  isWebGLAvailable,
  scheduleNextFrame,
  useReducedMotion,
} from '../../lib/webgl';
import { ACADEMY } from '../../data/academy';
import { MEDIA } from '../../data/media';

interface InteractiveCourseSceneProps {
  variant: CourseSceneVariant;
  courseNumber: string;
  roleSummary: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
}

const FOV_DEG = 34;
const HALF_TAN_Y = Math.tan(THREE.MathUtils.degToRad(FOV_DEG / 2));
const STAGE_W = 6.4;
const STAGE_H = 3.6;

export default function InteractiveCourseScene({
  variant,
  courseNumber,
  roleSummary,
  fallbackSrc,
  alt,
  className = 'h-[430px] sm:h-[500px] w-full',
}: InteractiveCourseSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const reducedMotion = useReducedMotion();
  const [webglReady, setWebglReady] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [textureLoaded, setTextureLoaded] = useState(false);

  const [subjects, setSubjects] = useState<CourseSceneSubject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<PhotorealCourseStage | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const pausedRef = useRef(false);
  const reducedMotionRef = useRef(reducedMotion);
  const isVisibleRef = useRef(true);

  const cameraGoalRef = useRef({
    yaw: 0,
    pitch: 0,
    zoom: 1.04,
    targetX: 0,
    targetY: 0,
    autoMotion: true,
  });

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  const focusSubject = useCallback((subject: CourseSceneSubject) => {
    setSelectedId(subject.id);
    selectedIdRef.current = subject.id;

    const worldX = (subject.uv[0] - 0.5) * STAGE_W;
    const worldY = (0.5 - subject.uv[1]) * STAGE_H;

    cameraGoalRef.current = {
      yaw: subject.focusView.yaw,
      pitch: subject.focusView.pitch,
      zoom: subject.focusView.zoom,
      targetX: worldX * 0.62,
      targetY: worldY * 0.58,
      autoMotion: false,
    };
  }, []);

  const resetView = useCallback(() => {
    setSelectedId(null);
    selectedIdRef.current = null;
    cameraGoalRef.current = {
      yaw: 0,
      pitch: 0,
      zoom: 1.04,
      targetX: 0,
      targetY: 0,
      autoMotion: true,
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    if (!isWebGLAvailable()) {
      setWebglReady(false);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x051326);

    const camera = new THREE.PerspectiveCamera(FOV_DEG, 16 / 10, 0.1, 40);

    const textureLoader = new THREE.TextureLoader();
    const colorTexture = textureLoader.load(
      fallbackSrc,
      () => {
        setTextureLoaded(true);
      },
      undefined,
      () => {
        setWebglReady(false);
      },
    );
    colorTexture.colorSpace = THREE.SRGBColorSpace;
    colorTexture.minFilter = THREE.LinearMipmapLinearFilter;
    colorTexture.magFilter = THREE.LinearFilter;
    colorTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const stage = buildPhotorealCourseStage(variant, colorTexture);
    scene.add(stage.group);
    stageRef.current = stage;
    setSubjects(stage.subjects);

    let baseDistance = 5.0;
    const computeBaseDistance = (aspect: number) => {
      const safeScale = 0.88;
      const zH = (STAGE_H * safeScale) / (2 * HALF_TAN_Y);
      const zW = (STAGE_W * safeScale) / (2 * HALF_TAN_Y * Math.max(aspect, 0.6));
      return Math.min(zH, zW);
    };

    let viewportW = container.clientWidth || 640;
    let viewportH = container.clientHeight || 380;

    const resize = () => {
      viewportW = container.clientWidth || 640;
      viewportH = container.clientHeight || 380;
      const aspect = viewportW / viewportH;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, viewportH, false);
      baseDistance = computeBaseDistance(aspect);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const lookTarget = new THREE.Vector3();
    const projScratch = new THREE.Vector3();

    let pointerDown = false;
    let pointerMoved = 0;
    let lastX = 0;
    let lastY = 0;
    let lastHoverCheck = 0;

    const pickRealSubject = (clientX: number, clientY: number): CourseSceneSubject | null => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(stage.planeMesh, false);
      if (hits.length > 0 && hits[0].uv) {
        const u = hits[0].uv.x;
        const vTopDown = 1.0 - hits[0].uv.y;
        return stage.pickSubjectAtUv(u, vTopDown);
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDown = true;
      pointerMoved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerDown) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        pointerMoved += Math.abs(dx) + Math.abs(dy);

        if (pointerMoved > 5) {
          setIsDragging(true);
          cameraGoalRef.current.autoMotion = false;
          cameraGoalRef.current.yaw = THREE.MathUtils.clamp(
            cameraGoalRef.current.yaw - dx * 0.0022,
            -0.28,
            0.28,
          );
          cameraGoalRef.current.pitch = THREE.MathUtils.clamp(
            cameraGoalRef.current.pitch + dy * 0.0018,
            -0.16,
            0.16,
          );
        }
        return;
      }

      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      const hitSubject = pickRealSubject(e.clientX, e.clientY);
      const nextId = hitSubject?.id ?? null;
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        setHoveredId(nextId);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }

      if (pointerMoved <= 6) {
        const hitSubject = pickRealSubject(e.clientX, e.clientY);
        if (hitSubject) {
          const worldX = (hitSubject.uv[0] - 0.5) * STAGE_W;
          const worldY = (0.5 - hitSubject.uv[1]) * STAGE_H;
          setSelectedId(hitSubject.id);
          selectedIdRef.current = hitSubject.id;
          cameraGoalRef.current = {
            yaw: hitSubject.focusView.yaw,
            pitch: hitSubject.focusView.pitch,
            zoom: hitSubject.focusView.zoom,
            targetX: worldX * 0.62,
            targetY: worldY * 0.58,
            autoMotion: false,
          };
        } else if (selectedIdRef.current !== null) {
          setSelectedId(null);
          selectedIdRef.current = null;
          cameraGoalRef.current = {
            yaw: 0,
            pitch: 0,
            zoom: 1.04,
            targetX: 0,
            targetY: 0,
            autoMotion: true,
          };
        }
      }
    };

    const onPointerLeave = () => {
      if (hoveredIdRef.current !== null) {
        hoveredIdRef.current = null;
        setHoveredId(null);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    const onContextRestored = () => {
      setContextLost(false);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const currentCam = {
      yaw: 0,
      pitch: 0,
      zoom: 1.04,
      targetX: 0,
      targetY: 0,
      focusU: 0.5,
      focusV: 0.5,
    };

    let disposed = false;
    let rafId = 0;
    let timerRef: number | undefined;
    let lastTime = performance.now();
    let elapsed = 0;

    const frame = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isVisibleRef.current && !document.hidden) {
        const isPaused = pausedRef.current || reducedMotionRef.current;
        if (!isPaused) {
          elapsed += dt;
        }

        const goal = cameraGoalRef.current;
        let desiredYaw = goal.yaw;
        let desiredPitch = goal.pitch;
        let desiredZoom = goal.zoom;
        let desiredTx = goal.targetX;
        let desiredTy = goal.targetY;

        if (goal.autoMotion && !isPaused) {
          const phaseOffset = variant === 'ground' ? 0 : 1.7;
          desiredYaw = Math.sin(elapsed * 0.42 + phaseOffset) * 0.13;
          desiredPitch = Math.cos(elapsed * 0.3 + phaseOffset) * 0.05;
          desiredZoom = 1.07 + Math.sin(elapsed * 0.26 + phaseOffset) * 0.045;
          desiredTx = Math.sin(elapsed * 0.24 + phaseOffset) * 0.22;
          desiredTy = Math.cos(elapsed * 0.21 + phaseOffset) * 0.07;
        }

        const dampRate = 4.6;
        currentCam.yaw = THREE.MathUtils.damp(currentCam.yaw, desiredYaw, dampRate, dt);
        currentCam.pitch = THREE.MathUtils.damp(currentCam.pitch, desiredPitch, dampRate, dt);
        currentCam.zoom = THREE.MathUtils.damp(currentCam.zoom, desiredZoom, dampRate, dt);

        const dist = baseDistance / currentCam.zoom;
        const visH = 2 * dist * HALF_TAN_Y;
        const visW = visH * camera.aspect;
        const maxTx = Math.max(0, (STAGE_W * 0.94 - visW) * 0.45);
        const maxTy = Math.max(0, (STAGE_H * 0.94 - visH) * 0.45);

        currentCam.targetX = THREE.MathUtils.damp(
          currentCam.targetX,
          THREE.MathUtils.clamp(desiredTx, -maxTx, maxTx),
          dampRate,
          dt,
        );
        currentCam.targetY = THREE.MathUtils.damp(
          currentCam.targetY,
          THREE.MathUtils.clamp(desiredTy, -maxTy, maxTy),
          dampRate,
          dt,
        );

        const orbitRadius = dist;
        camera.position.set(
          currentCam.targetX + Math.sin(currentCam.yaw) * orbitRadius * 0.58,
          currentCam.targetY + Math.sin(currentCam.pitch) * orbitRadius * 0.55,
          Math.cos(currentCam.yaw) * orbitRadius,
        );
        lookTarget.set(currentCam.targetX, currentCam.targetY, 0.08);
        camera.lookAt(lookTarget);

        const parallaxX = currentCam.yaw * 0.11;
        const parallaxY = -currentCam.pitch * 0.09;

        const activeTargetId = selectedIdRef.current ?? hoveredIdRef.current;
        const focusTargetSubject = activeTargetId
          ? stage.subjects.find((s) => s.id === activeTargetId) ?? null
          : null;

        if (focusTargetSubject) {
          currentCam.focusU = THREE.MathUtils.damp(
            currentCam.focusU,
            focusTargetSubject.uv[0],
            7,
            dt,
          );
          currentCam.focusV = THREE.MathUtils.damp(
            currentCam.focusV,
            1.0 - focusTargetSubject.uv[1],
            7,
            dt,
          );
        }

        const focusStrength = selectedIdRef.current ? 1.0 : hoveredIdRef.current ? 0.55 : 0.0;

        stage.update(
          elapsed,
          dt,
          parallaxX,
          parallaxY,
          currentCam.focusU,
          currentCam.focusV,
          focusStrength,
          isPaused,
        );

        renderer.render(scene, camera);

        for (const s of stage.subjects) {
          const el = markerRefs.current[s.id];
          if (!el) continue;
          stage.getSubjectWorldPosition(s, projScratch);
          projScratch.project(camera);

          const nx = projScratch.x * 0.5 + 0.5;
          const ny = -projScratch.y * 0.5 + 0.5;
          const px = nx * viewportW;
          const py = ny * viewportH;
          const inBounds = nx >= 0.05 && nx <= 0.95 && ny >= 0.14 && ny <= 0.78;

          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = inBounds ? '1' : '0';
          el.style.pointerEvents = inBounds ? 'auto' : 'none';
        }
      }

      scheduleNextFrame(
        renderer,
        isSoftwareGl,
        () => {
          if (!disposed) {
            rafId = requestAnimationFrame(frame);
          }
        },
        (id) => {
          timerRef = id;
        },
      );
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (timerRef !== undefined) window.clearTimeout(timerRef);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      stage.dispose();
      stageRef.current = null;
      colorTexture.dispose();
      renderer.dispose();
    };
  }, [variant, fallbackSrc]);

  const activeSubject = subjects.find((s) => s.id === selectedId) ?? null;
  const hoveredSubject = subjects.find((s) => s.id === hoveredId) ?? null;

  if (!webglReady || contextLost) {
    return (
      <div className={`relative overflow-hidden bg-[#051326] ${className}`}>
        <img
          src={fallbackSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(4,16,33,0.92) 0%, rgba(7,26,51,0.28) 45%, transparent 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-4 bottom-4 space-y-1">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4DFAA]">
            {roleSummary}
          </p>
          <p className="font-serif text-xs tracking-[0.14em] text-[#E5CD96]/90">
            {ACADEMY.name} · Course {courseNumber}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none overflow-hidden bg-[#051326] ${className}`}
    >
      {!textureLoaded && (
        <img
          src={fallbackSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
      )}

      <canvas
        ref={canvasRef}
        aria-label={alt}
        className={`block h-full w-full touch-none ${
          isDragging ? 'cursor-grabbing' : hoveredSubject ? 'cursor-pointer' : 'cursor-grab'
        }`}
      />

      {/* Grandeur Architectural Double-Bezel Champagne-Gold Proscenium Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#E5CD96]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[#E5CD96]/35 shadow-[inset_0_0_24px_rgba(229,205,150,0.08)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 top-2.5 h-5 w-5 border-l-2 border-t-2 border-[#F4DFAA]/90"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-2.5 h-5 w-5 border-r-2 border-t-2 border-[#F4DFAA]/90"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 h-5 w-5 border-b-2 border-l-2 border-[#F4DFAA]/90"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 h-5 w-5 border-b-2 border-r-2 border-[#F4DFAA]/90"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-3 h-[2px] w-24 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#F4DFAA]/80 to-transparent"
      />

      {/* Live 3D-Projected Interactive Indication Pins Anchored to Every Staff, Crew, Passenger & Aircraft */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {subjects.map((subject) => {
          const isSelected = subject.id === selectedId;
          const isHovered = subject.id === hoveredId;
          return (
            <button
              key={subject.id}
              ref={(el) => {
                markerRefs.current[subject.id] = el;
              }}
              type="button"
              onClick={() => focusSubject(subject)}
              onMouseEnter={() => {
                hoveredIdRef.current = subject.id;
                setHoveredId(subject.id);
              }}
              onMouseLeave={() => {
                if (hoveredIdRef.current === subject.id) {
                  hoveredIdRef.current = null;
                  setHoveredId(null);
                }
              }}
              aria-label={`Inspect ${subject.name}`}
              style={{
                left: 0,
                top: 0,
                position: 'absolute',
                opacity: 0,
              }}
              className="group/pin pointer-events-auto flex items-center gap-1.5 transition-opacity duration-200 focus:outline-none"
            >
              <span
                className={`relative flex h-7 w-7 items-center justify-center rounded-full border transition-transform duration-200 shadow-[0_4px_14px_rgba(0,0,0,0.75)] ${
                  isSelected
                    ? 'scale-115 border-[#FFF4D6] bg-gradient-to-br from-[#F3DC9E] to-[#B68E3F] text-[#051326] ring-2 ring-[#E5CD96]/55'
                    : isHovered
                      ? 'scale-110 border-[#F3DC9E] bg-[#051326]/95 text-[#F4DFAA] ring-1 ring-[#E5CD96]/45'
                      : 'border-[#E5CD96]/85 bg-[#051326]/88 text-[#E5CD96] hover:scale-110'
                }`}
              >
                {subject.category === 'staff' ? (
                  <UserCheck className="h-3.5 w-3.5" />
                ) : subject.category === 'aircraft' ? (
                  <Plane className="h-3.5 w-3.5" />
                ) : (
                  <Users className="h-3.5 w-3.5" />
                )}
              </span>

              {(isSelected || isHovered) && (
                <span className="rounded-sm border border-[#E5CD96]/75 bg-[#051326]/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F4DFAA] shadow-xl whitespace-nowrap">
                  {subject.shortLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Measured Top & Bottom Contrast Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24"
        style={{
          background:
            'linear-gradient(to bottom, rgba(4,14,29,0.82) 0%, rgba(4,14,29,0.28) 58%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{
          background:
            'linear-gradient(to top, rgba(4,14,29,0.88) 0%, rgba(4,14,29,0.22) 60%, transparent 100%)',
        }}
      />

      {/* Grand Editorial Top Header */}
      <div className="pointer-events-none absolute inset-x-5 top-4.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2.5">
            <img
              src={MEDIA.officialLogoPath}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-full object-cover ring-1 ring-[#F4DFAA]/95 shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.6)]"
            />
            <span className="font-serif text-xs sm:text-[13px] font-semibold tracking-[0.2em] text-[#F6E3B4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] truncate">
              {variant === 'ground'
                ? 'INTERNATIONAL TERMINAL · 3D OPERATIONS'
                : 'FIRST-CLASS CABIN · 3D HOSPITALITY'}
            </span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-[#F5F6F8]/92 drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
            {hoveredSubject && !activeSubject
              ? `Click to focus on ${hoveredSubject.name}`
              : 'Drag for 3D depth · Click any staff, crew, passenger or aircraft'}
          </p>
        </div>

        <span className="font-serif text-xs font-semibold tracking-[0.2em] uppercase text-[#F6E3B4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap shrink-0 tabular-nums">
          Course {courseNumber}
        </span>
      </div>

      {/* Royal Double-Trimmed Role-in-Action Inspector Card */}
      {activeSubject && (
        <div className="absolute left-4 right-4 top-16 sm:right-auto sm:max-w-sm rounded-sm border border-[#E5CD96]/70 bg-[#051326]/96 p-3.5 shadow-[0_20px_48px_rgba(0,0,0,0.75)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
                {activeSubject.roleTitle}
              </p>
              <p className="mt-1 font-serif text-base font-semibold tracking-wide text-white">
                {activeSubject.name}
              </p>
              <div className="my-1.5 h-px w-12 bg-[#C6A45B]/75" />
              <p className="text-xs leading-relaxed text-[#F5F6F8]/88">
                {activeSubject.actionSummary}
              </p>
            </div>
            <button
              type="button"
              onClick={resetView}
              aria-label="Close role highlight"
              className="rounded-sm border border-[#C6A45B]/30 p-1 text-[#E5CD96] hover:border-[#E5CD96] hover:bg-white/10 hover:text-white transition-colors shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Grand Collapsible Bottom Control Console */}
      <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex flex-col items-stretch">
        {dockOpen ? (
          <div className="rounded-sm border border-[#C6A45B]/60 bg-[#051326]/96 px-3 py-2 shadow-[0_14px_36px_rgba(0,0,0,0.72)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {subjects.map((subject) => {
                  const selected = subject.id === selectedId;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => focusSubject(subject)}
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium tracking-wide transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-[#FFF0C2] bg-gradient-to-r from-[#E5CD96] to-[#C6A45B] text-[#051326] font-semibold shadow'
                          : 'border-[#C6A45B]/35 bg-[#0A203E] text-[#F5F6F8]/92 hover:border-[#E5CD96]/80 hover:text-[#F4DFAA]'
                      }`}
                    >
                      {subject.category === 'staff' ? (
                        <UserCheck className="h-3 w-3 shrink-0" />
                      ) : subject.category === 'aircraft' ? (
                        <Plane className="h-3 w-3 shrink-0" />
                      ) : (
                        <Users className="h-3 w-3 shrink-0" />
                      )}
                      <span>{subject.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPaused((prev) => !prev)}
                  aria-label={paused ? 'Play 3D motion' : 'Pause 3D motion'}
                  title={paused ? 'Play 3D motion' : 'Pause 3D motion'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#C6A45B]/40 bg-[#0A203E] text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors"
                >
                  {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Reset camera view"
                  title="Reset camera view"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#C6A45B]/40 bg-[#0A203E] text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDockOpen(false)}
                  aria-label="Hide controls"
                  title="Hide controls"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#C6A45B]/40 bg-[#0A203E] text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setDockOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#C6A45B]/60 bg-[#051326]/96 px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4DFAA] hover:border-[#E5CD96] hover:text-white transition-colors shadow-xl"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Interactive Controls</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
