import * as THREE from 'three';

export type CourseSceneVariant = 'ground' | 'cabin';

export interface CourseSceneSubject {
  id: string;
  name: string;
  shortLabel: string;
  category: 'staff' | 'passenger' | 'aircraft';
  roleTitle: string;
  actionSummary: string;
  /** Normalized image coordinates (u: 0..1 left-to-right, v: 0..1 top-to-bottom) */
  uv: [number, number];
  /** Calibrated foreground depth (0 = far background, 1 = closest foreground) */
  depth: number;
  /** Interactive hit radius in normalized image space for direct clicking on the real person/subject */
  hitRadius: [number, number];
  /** Target 3D camera view when focused */
  focusView: {
    yaw: number;
    pitch: number;
    zoom: number;
  };
}

export interface PhotorealCourseStage {
  group: THREE.Group;
  subjects: CourseSceneSubject[];
  material: THREE.ShaderMaterial;
  planeMesh: THREE.Mesh;
  /** Projects a subject's 3D world anchor onto normalized screen coords */
  getSubjectWorldPosition: (subject: CourseSceneSubject, out: THREE.Vector3) => THREE.Vector3;
  /** Finds a subject under normalized UV coords (u: 0..1, vTopDown: 0..1) */
  pickSubjectAtUv: (u: number, vTopDown: number) => CourseSceneSubject | null;
  update: (
    elapsed: number,
    dt: number,
    parallaxX: number,
    parallaxY: number,
    focusUvX: number,
    focusUvY: number,
    focusStrength: number,
    paused: boolean,
  ) => void;
  dispose: () => void;
}

const STAGE_WIDTH = 6.4;
const STAGE_HEIGHT = 3.6;
const DEPTH_RELIEF = 0.42;

const GROUND_STAFF_SUBJECTS: CourseSceneSubject[] = [
  {
    id: 'gs-checkin-exec',
    name: 'Check-In Executive',
    shortLabel: 'Check-In Staff',
    category: 'staff',
    roleTitle: 'Ground Staff · Check-In & Boarding Pass Desk',
    actionSummary:
      'Welcomes passengers at Gate G42, verifies passport and visa documents, assigns cabin seating, and hands over printed boarding passes.',
    uv: [0.37, 0.48],
    depth: 0.78,
    hitRadius: [0.11, 0.25],
    focusView: { yaw: -0.14, pitch: 0.03, zoom: 1.48 },
  },
  {
    id: 'gs-gate-officer',
    name: 'Boarding & Gate Officer',
    shortLabel: 'Gate Officer',
    category: 'staff',
    roleTitle: 'Ground Staff · Flight Manifest & Gate Operations',
    actionSummary:
      'Operates airport check-in terminals, updates passenger manifests, scans travel credentials, and coordinates on-time boarding closure.',
    uv: [0.79, 0.48],
    depth: 0.94,
    hitRadius: [0.13, 0.3],
    focusView: { yaw: 0.16, pitch: 0.02, zoom: 1.44 },
  },
  {
    id: 'gs-passenger',
    name: 'Departing Passenger',
    shortLabel: 'Passenger',
    category: 'passenger',
    roleTitle: 'Passenger · Terminal Check-In & Hospitality',
    actionSummary:
      'Presents passport and receives boarding pass assistance with courteous five-star airport customer service before security and boarding.',
    uv: [0.61, 0.45],
    depth: 0.7,
    hitRadius: [0.09, 0.2],
    focusView: { yaw: 0.04, pitch: 0.04, zoom: 1.54 },
  },
  {
    id: 'gs-aircraft-ramp',
    name: 'Widebody Airliner & Ramp Ops',
    shortLabel: 'Aircraft & Ramp',
    category: 'aircraft',
    roleTitle: 'Ground Handling · Aircraft Turnaround & Baggage Ramp',
    actionSummary:
      'Coordinates ramp marshalling, baggage trolley loading, catering dock clearance, and pushback readiness for parked international widebody jets.',
    uv: [0.35, 0.34],
    depth: 0.22,
    hitRadius: [0.18, 0.14],
    focusView: { yaw: -0.17, pitch: 0.08, zoom: 1.52 },
  },
  {
    id: 'gs-concourse',
    name: 'Departure Concourse & Gate',
    shortLabel: 'Terminal Flow',
    category: 'passenger',
    roleTitle: 'Airport Operations · Concourse Wayfinding & Baggage',
    actionSummary:
      'Assists international passengers moving through the terminal concourse with carry-on baggage guidance, gate directions, and priority boarding.',
    uv: [0.51, 0.72],
    depth: 0.88,
    hitRadius: [0.14, 0.16],
    focusView: { yaw: 0.0, pitch: -0.07, zoom: 1.42 },
  },
];

const CABIN_CREW_SUBJECTS: CourseSceneSubject[] = [
  {
    id: 'cc-senior-crew',
    name: 'Senior Cabin Crew',
    shortLabel: 'Senior Crew',
    category: 'staff',
    roleTitle: 'Cabin Crew · In-Flight Hospitality & Meal Service',
    actionSummary:
      'Delivers refined five-star refreshment and meal service along the aircraft aisle with poised international airline grooming and warm care.',
    uv: [0.64, 0.46],
    depth: 0.92,
    hitRadius: [0.13, 0.3],
    focusView: { yaw: 0.12, pitch: 0.03, zoom: 1.44 },
  },
  {
    id: 'cc-flight-steward',
    name: 'Flight Steward',
    shortLabel: 'Flight Steward',
    category: 'staff',
    roleTitle: 'Cabin Crew · Safety Readiness & Trolley Operations',
    actionSummary:
      'Manages the in-flight service trolley, conducts cabin safety and seatbelt checks, and ensures calm passenger assistance throughout the flight.',
    uv: [0.45, 0.39],
    depth: 0.72,
    hitRadius: [0.1, 0.24],
    focusView: { yaw: -0.04, pitch: 0.06, zoom: 1.52 },
  },
  {
    id: 'cc-front-passenger',
    name: 'Business-Class Passenger',
    shortLabel: 'Aisle Guest',
    category: 'passenger',
    roleTitle: 'Passenger · Personalized Cabin Hospitality',
    actionSummary:
      'Receives attentive refreshment service and comfort care in plush reclining navy-and-gold aircraft seating.',
    uv: [0.36, 0.66],
    depth: 0.88,
    hitRadius: [0.12, 0.18],
    focusView: { yaw: -0.1, pitch: -0.06, zoom: 1.5 },
  },
  {
    id: 'cc-window-guest',
    name: 'Window Seat Passenger',
    shortLabel: 'Window Guest',
    category: 'passenger',
    roleTitle: 'Passenger · Above-the-Clouds Cabin Comfort',
    actionSummary:
      'Relaxes beside panoramic oval aircraft windows overlooking sunlit clouds while cabin crew maintain effortless service across every row.',
    uv: [0.8, 0.59],
    depth: 0.62,
    hitRadius: [0.12, 0.2],
    focusView: { yaw: 0.18, pitch: -0.03, zoom: 1.48 },
  },
  {
    id: 'cc-row-guests',
    name: 'Cabin Row Passengers',
    shortLabel: 'Cabin Guests',
    category: 'passenger',
    roleTitle: 'Passenger · Boarding Welcome & In-Flight Care',
    actionSummary:
      'Experiences attentive boarding greetings, overhead stowage assistance, safety demonstrations, and continuous hospitality at cruising altitude.',
    uv: [0.14, 0.56],
    depth: 0.58,
    hitRadius: [0.12, 0.2],
    focusView: { yaw: -0.2, pitch: -0.02, zoom: 1.48 },
  },
];

interface DepthBlob {
  x: number;
  y: number;
  rx: number;
  ry: number;
  intensity: number;
}

function createCalibratedDepthTexture(variant: CourseSceneVariant): THREE.CanvasTexture {
  const w = 512;
  const h = 288;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (variant === 'ground') {
    baseGrad.addColorStop(0, 'rgb(34,34,34)');
    baseGrad.addColorStop(0.55, 'rgb(88,88,88)');
    baseGrad.addColorStop(1, 'rgb(185,185,185)');
  } else {
    baseGrad.addColorStop(0, 'rgb(75,75,75)');
    baseGrad.addColorStop(0.45, 'rgb(58,58,58)');
    baseGrad.addColorStop(1, 'rgb(215,215,215)');
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  const blobs: DepthBlob[] =
    variant === 'ground'
      ? [
          { x: 0.81, y: 0.56, rx: 0.21, ry: 0.44, intensity: 0.96 },
          { x: 0.52, y: 0.78, rx: 0.3, ry: 0.3, intensity: 0.9 },
          { x: 0.19, y: 0.88, rx: 0.12, ry: 0.2, intensity: 0.86 },
          { x: 0.36, y: 0.5, rx: 0.16, ry: 0.34, intensity: 0.8 },
          { x: 0.61, y: 0.47, rx: 0.13, ry: 0.28, intensity: 0.72 },
        ]
      : [
          { x: 0.22, y: 0.88, rx: 0.28, ry: 0.24, intensity: 0.98 },
          { x: 0.64, y: 0.52, rx: 0.19, ry: 0.44, intensity: 0.94 },
          { x: 0.36, y: 0.7, rx: 0.18, ry: 0.3, intensity: 0.88 },
          { x: 0.53, y: 0.78, rx: 0.15, ry: 0.28, intensity: 0.84 },
          { x: 0.45, y: 0.42, rx: 0.15, ry: 0.32, intensity: 0.72 },
          { x: 0.82, y: 0.68, rx: 0.18, ry: 0.28, intensity: 0.66 },
          { x: 0.13, y: 0.6, rx: 0.17, ry: 0.28, intensity: 0.62 },
        ];

  ctx.globalCompositeOperation = 'lighten';
  for (const b of blobs) {
    ctx.save();
    ctx.translate(b.x * w, b.y * h);
    ctx.scale(1, (b.ry * h) / (b.rx * w));
    const r = b.rx * w;
    const g = ctx.createRadialGradient(0, 0, r * 0.14, 0, 0, r);
    const val = Math.round(b.intensity * 255);
    g.addColorStop(0, `rgb(${val},${val},${val})`);
    g.addColorStop(
      0.55,
      `rgb(${Math.round(val * 0.78)},${Math.round(val * 0.78)},${Math.round(val * 0.78)})`,
    );
    g.addColorStop(1, 'rgb(0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.globalCompositeOperation = 'multiply';
  if (variant === 'ground') {
    const winGrad = ctx.createRadialGradient(w * 0.26, h * 0.32, 20, w * 0.26, h * 0.32, w * 0.38);
    winGrad.addColorStop(0, 'rgb(95,95,95)');
    winGrad.addColorStop(1, 'rgb(255,255,255)');
    ctx.fillStyle = winGrad;
    ctx.fillRect(0, 0, w, h);
  } else {
    const winGrad = ctx.createRadialGradient(w * 0.9, h * 0.52, 16, w * 0.9, h * 0.52, w * 0.24);
    winGrad.addColorStop(0, 'rgb(110,110,110)');
    winGrad.addColorStop(1, 'rgb(255,255,255)');
    ctx.fillStyle = winGrad;
    ctx.fillRect(0, 0, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

const VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uDepthRelief;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthMap, uv).r;
    vDepth = depth;

    vec3 pos = position;
    float curve = -0.14 * (uv.x - 0.5) * (uv.x - 0.5);
    float breath = sin(uTime * 1.45 + uv.x * 3.0) * 0.006 * smoothstep(0.55, 0.95, depth);
    pos.z += (depth - 0.35) * uDepthRelief + curve + breath;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uColorMap;
  uniform sampler2D uDepthMap;
  uniform vec2 uParallax;
  uniform float uTime;
  uniform vec2 uFocusUv;
  uniform float uFocusStrength;
  uniform vec2 uSunOrigin;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    float d0 = texture2D(uDepthMap, vUv).r;
    vec2 offset1 = uParallax * (d0 - 0.42);
    vec2 uv1 = clamp(vUv - offset1 * 0.55, vec2(0.003), vec2(0.997));
    float d1 = texture2D(uDepthMap, uv1).r;

    float fgMask = smoothstep(0.58, 0.92, d1);
    vec2 lifeMotion = vec2(
      sin(uTime * 0.95 + vUv.y * 2.5) * 0.0012,
      cos(uTime * 1.35 + vUv.x * 2.0) * 0.0014
    ) * fgMask;

    vec2 finalUv = clamp(vUv - uParallax * (d1 - 0.42) + lifeMotion, vec2(0.003), vec2(0.997));
    vec3 color = texture2D(uColorMap, finalUv).rgb;

    // Grand luxury aviation cinema grading: warm golden-hour sunlight bloom & anamorphic glint
    float sunDist = distance(
      finalUv,
      uSunOrigin + vec2(sin(uTime * 0.42) * 0.04, cos(uTime * 0.32) * 0.02)
    );
    float sunBloom = exp(-sunDist * 2.85) * (0.125 + 0.036 * sin(uTime * 0.85));
    color += vec3(1.0, 0.87, 0.58) * sunBloom;

    // Subtle horizontal anamorphic golden cinema flare band from sunlit window origin
    float bandY = exp(-abs(finalUv.y - uSunOrigin.y) * 16.0);
    float bandX = exp(-abs(finalUv.x - uSunOrigin.x) * 2.0);
    color += vec3(0.98, 0.84, 0.54) * bandY * bandX * 0.08;

    // Subtle royal editorial contrast richness
    color = mix(color, color * color * (3.0 - 2.0 * color), 0.14);

    // Interactive champagne-gold spotlight highlight when hovering or focusing a real staff/passenger
    if (uFocusStrength > 0.001) {
      vec2 aspectDiff = (finalUv - uFocusUv) * vec2(1.65, 1.0);
      float dist = length(aspectDiff);
      float spot = 1.0 - smoothstep(0.11, 0.36, dist);
      float ring = smoothstep(0.16, 0.205, dist) * (1.0 - smoothstep(0.205, 0.265, dist));

      float dimFactor = mix(1.0, 0.72 + 0.36 * spot, uFocusStrength);
      color *= dimFactor;
      color += vec3(1.0, 0.86, 0.55) * ring * 0.22 * uFocusStrength;
    }

    // Rich cinema vignette framing
    float vig = 1.0 - smoothstep(0.52, 1.08, length((vUv - 0.5) * vec2(1.16, 1.06)));
    color *= mix(0.76, 1.03, vig);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export function buildPhotorealCourseStage(
  variant: CourseSceneVariant,
  colorTexture: THREE.Texture,
): PhotorealCourseStage {
  const group = new THREE.Group();
  const subjects = variant === 'ground' ? GROUND_STAFF_SUBJECTS : CABIN_CREW_SUBJECTS;
  const depthTexture = createCalibratedDepthTexture(variant);

  const planeGeo = new THREE.PlaneGeometry(STAGE_WIDTH, STAGE_HEIGHT, 96, 54);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColorMap: { value: colorTexture },
      uDepthMap: { value: depthTexture },
      uDepthRelief: { value: DEPTH_RELIEF },
      uParallax: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uFocusUv: { value: new THREE.Vector2(0.5, 0.5) },
      uFocusStrength: { value: 0 },
      uSunOrigin: {
        value:
          variant === 'ground'
            ? new THREE.Vector2(0.18, 0.68)
            : new THREE.Vector2(0.88, 0.54),
      },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });

  const planeMesh = new THREE.Mesh(planeGeo, material);
  group.add(planeMesh);

  // Luminous golden sunlit atmospheric particles drifting slowly in 3D space
  const particleCount = 52;
  const positions = new Float32Array(particleCount * 3);
  const phases = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * (STAGE_WIDTH * 0.88);
    positions[i * 3 + 1] = (Math.random() - 0.5) * (STAGE_HEIGHT * 0.82);
    positions[i * 3 + 2] = 0.25 + Math.random() * 1.05;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const moteCanvas = document.createElement('canvas');
  moteCanvas.width = 32;
  moteCanvas.height = 32;
  const mCtx = moteCanvas.getContext('2d')!;
  const mGrad = mCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
  mGrad.addColorStop(0, 'rgba(255, 242, 200, 0.95)');
  mGrad.addColorStop(0.5, 'rgba(229, 205, 150, 0.4)');
  mGrad.addColorStop(1, 'rgba(229, 205, 150, 0)');
  mCtx.fillStyle = mGrad;
  mCtx.fillRect(0, 0, 32, 32);
  const moteTex = new THREE.CanvasTexture(moteCanvas);

  const moteMat = new THREE.PointsMaterial({
    map: moteTex,
    size: 0.09,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  const getSubjectWorldPosition = (
    subject: CourseSceneSubject,
    out: THREE.Vector3,
  ): THREE.Vector3 => {
    const u = subject.uv[0];
    const vGl = 1.0 - subject.uv[1];
    const x = (u - 0.5) * STAGE_WIDTH;
    const y = (vGl - 0.5) * STAGE_HEIGHT;
    const curve = -0.14 * (u - 0.5) * (u - 0.5);
    const z = (subject.depth - 0.35) * DEPTH_RELIEF + curve + 0.04;
    return out.set(x, y, z);
  };

  const pickSubjectAtUv = (u: number, vTopDown: number): CourseSceneSubject | null => {
    let best: CourseSceneSubject | null = null;
    let bestScore = Infinity;

    for (const s of subjects) {
      const dx = (u - s.uv[0]) / s.hitRadius[0];
      const dy = (vTopDown - s.uv[1]) / s.hitRadius[1];
      const distSq = dx * dx + dy * dy;
      if (distSq <= 1.0 && distSq < bestScore) {
        bestScore = distSq;
        best = s;
      }
    }
    return best;
  };

  const update = (
    elapsed: number,
    dt: number,
    parallaxX: number,
    parallaxY: number,
    focusUvX: number,
    focusUvY: number,
    focusStrength: number,
    paused: boolean,
  ) => {
    material.uniforms.uTime.value = elapsed;
    material.uniforms.uParallax.value.set(parallaxX, parallaxY);
    material.uniforms.uFocusUv.value.set(focusUvX, focusUvY);
    material.uniforms.uFocusStrength.value = THREE.MathUtils.damp(
      material.uniforms.uFocusStrength.value,
      focusStrength,
      6.5,
      dt,
    );

    if (!paused) {
      const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const phase = phases[i];
        let x = posAttr.getX(i) + Math.sin(elapsed * 0.35 + phase) * dt * 0.04;
        let y = posAttr.getY(i) + dt * 0.028;
        if (y > STAGE_HEIGHT * 0.44) y = -STAGE_HEIGHT * 0.44;
        if (x > STAGE_WIDTH * 0.46) x = -STAGE_WIDTH * 0.46;
        if (x < -STAGE_WIDTH * 0.46) x = STAGE_WIDTH * 0.46;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }
  };

  const dispose = () => {
    planeGeo.dispose();
    material.dispose();
    depthTexture.dispose();
    moteGeo.dispose();
    moteMat.dispose();
    moteTex.dispose();
  };

  return {
    group,
    subjects,
    material,
    planeMesh,
    getSubjectWorldPosition,
    pickSubjectAtUv,
    update,
    dispose,
  };
}
