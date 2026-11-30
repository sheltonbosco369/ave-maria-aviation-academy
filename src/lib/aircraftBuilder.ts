import * as THREE from 'three';
import { MEDIA } from '../data/media';

export interface AircraftBuildResult {
  group: THREE.Group;
  fanBlades: THREE.Object3D[];
  dispose: () => void;
}

function drawCircularLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  // Slight 4% inset overscan crops out the outer JPEG white corners cleanly
  const drawSize = radius * 2.08;
  ctx.drawImage(img, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
  ctx.restore();

  // Crisp champagne gold rim around the circular seal
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#E5C167';
  ctx.lineWidth = Math.max(2, radius * 0.06);
  ctx.stroke();
  ctx.restore();
}

function createCircularLogoCanvasTexture(
  maxAnisotropy: number,
  rotationRad = 0,
): {
  texture: THREE.CanvasTexture;
  paint: (img: HTMLImageElement) => void;
} {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  const paint = (img: HTMLImageElement) => {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    if (rotationRad !== 0) {
      ctx.rotate(rotationRad);
    }
    drawCircularLogo(ctx, img, 0, 0, size * 0.465);
    ctx.restore();
    texture.needsUpdate = true;
  };

  return { texture, paint };
}

function paintFuselageCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  // Pearlescent executive white base
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, '#F7F8FA');
  baseGrad.addColorStop(0.55, '#F2F4F8');
  baseGrad.addColorStop(1, '#E7ECF2');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle fuselage panel seam lines (rings along length)
  ctx.strokeStyle = 'rgba(7, 26, 51, 0.06)';
  ctx.lineWidth = 1.2;
  for (let y = 120; y < 940; y += 68) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Paint Midnight Navy lower belly around u=0 and u=1
  const bellyWidth = width * 0.16;
  ctx.fillStyle = '#071A33';
  ctx.fillRect(0, 0, bellyWidth, height);
  ctx.fillRect(width - bellyWidth, 0, bellyWidth, height);

  // Champagne Gold sweeping cheatline separating navy belly and white upper cabin
  const goldGrad = ctx.createLinearGradient(0, 0, 0, height);
  goldGrad.addColorStop(0, '#E3CA8E');
  goldGrad.addColorStop(0.5, '#C6A45B');
  goldGrad.addColorStop(1, '#9E7E3A');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(bellyWidth, 0, 26, height);
  ctx.fillRect(width - bellyWidth - 26, 0, 26, height);

  // Thin accent gold pinstripe above main cheatline
  ctx.fillStyle = '#C6A45B';
  ctx.fillRect(bellyWidth + 34, 0, 6, height);
  ctx.fillRect(width - bellyWidth - 40, 0, 6, height);

  const paintSideBranding = (centerX: number, flipText: boolean) => {
    // Cabin windows along mid-fuselage
    ctx.fillStyle = '#0B1F3A';
    const windowOffsetX = flipText ? -18 : 18;
    for (let wy = 240; wy <= 780; wy += 19) {
      if ((wy > 380 && wy < 410) || (wy > 605 && wy < 635)) continue;
      ctx.beginPath();
      ctx.roundRect(centerX + windowOffsetX - 7, wy, 14, 9, 4);
      ctx.fill();

      ctx.fillStyle = 'rgba(229, 205, 150, 0.32)';
      ctx.fillRect(centerX + windowOffsetX - 4, wy + 1.5, 5, 3);
      ctx.fillStyle = '#0B1F3A';
    }

    // Cabin doors outline (fore and aft)
    ctx.strokeStyle = 'rgba(7, 26, 51, 0.35)';
    ctx.lineWidth = 2;
    [200, 392, 616, 800].forEach((dy) => {
      ctx.strokeRect(centerX + windowOffsetX - 18, dy, 36, 22);
    });

    // AVE MARIA AVIATION ACADEMY gold lettering above window line
    ctx.save();
    const textX = flipText ? centerX - 78 : centerX + 78;
    const textY = 475;
    ctx.translate(textX, textY);
    ctx.rotate(flipText ? Math.PI / 2 : -Math.PI / 2);

    ctx.fillStyle = '#071A33';
    ctx.font = '700 30px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('AVE MARIA', -185, -8);

    ctx.fillStyle = '#B59143';
    ctx.font = '600 16px Manrope, Arial, sans-serif';
    ctx.fillText('AVIATION ACADEMY', -185, 16);

    // Sleek gold speed underline
    ctx.fillStyle = '#C6A45B';
    ctx.fillRect(-185, 29, 365, 3);
    ctx.restore();
  };

  paintSideBranding(width * 0.25, false);
  paintSideBranding(width * 0.75, true);

  // Subtle midnight navy tail fade at the aft cone
  const aftGrad = ctx.createLinearGradient(0, 845, 0, height);
  aftGrad.addColorStop(0, 'rgba(7, 26, 51, 0)');
  aftGrad.addColorStop(0.35, 'rgba(7, 26, 51, 0.92)');
  aftGrad.addColorStop(1, '#071A33');
  ctx.fillStyle = aftGrad;
  ctx.fillRect(0, 845, width, height - 845);

  // Gold ribbon along aft navy transition
  ctx.fillStyle = '#C6A45B';
  ctx.fillRect(0, 844, width, 10);
}

function paintTailfinCanvas(ctx: CanvasRenderingContext2D, size: number) {
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#092242');
  grad.addColorStop(0.6, '#071A33');
  grad.addColorStop(1, '#041021');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Dynamic sweeping gold diagonal livery ribbons on vertical tail
  ctx.strokeStyle = '#C6A45B';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(20, 498);
  ctx.quadraticCurveTo(210, 290, 475, 30);
  ctx.stroke();

  ctx.strokeStyle = '#E5CD96';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 508);
  ctx.quadraticCurveTo(248, 312, 492, 86);
  ctx.stroke();
}

function createFuselageLiveryTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  paintFuselageCanvas(ctx, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createTailfinTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  paintTailfinCanvas(ctx, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createCloudTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Layered soft organic cloud puffs
  const puffs = [
    { x: 128, y: 128, r: 96, a: 0.55 },
    { x: 92, y: 138, r: 72, a: 0.48 },
    { x: 168, y: 134, r: 74, a: 0.45 },
    { x: 126, y: 100, r: 68, a: 0.42 },
  ];

  for (const p of puffs) {
    const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
    grad.addColorStop(0, `rgba(248, 244, 236, ${p.a})`);
    grad.addColorStop(0.45, `rgba(220, 226, 238, ${p.a * 0.55})`);
    grad.addColorStop(0.8, `rgba(170, 184, 206, ${p.a * 0.14})`);
    grad.addColorStop(1, 'rgba(170, 184, 206, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildCommercialAircraft(
  maxAnisotropy: number,
  quality: 'high' | 'mobile' = 'high',
): AircraftBuildResult {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const fanBlades: THREE.Object3D[] = [];

  const radialSegs = quality === 'high' ? 48 : 28;
  const smallSegs = quality === 'high' ? 28 : 16;

  // 1. Fuselage (LatheGeometry sculpted modern widebody profile along Y, then rotated +90 deg X so nose is at -Z or +Z)
  // Let's orient the nose toward +Z (pointing forward) so aircraft flies cleanly along +Z.
  // Lathe points: (radius, y) where y=0 is nose tip, y=11.8 is tail tip.
  // After rotation.x = -Math.PI/2 -> y maps to -Z, so nose at y=0 -> z=0, tail at z=-11.8.
  // Let's center fuselage at origin by shifting y from -5.8 (nose) to +6.0 (tail),
  // and with rotation.x = Math.PI / 2: (x, y, z) -> (x, -z, y), so y=-5.8 -> z=-5.8, y=+6.0 -> z=+6.0.
  // Wait: let's keep nose at +Z (+5.8) and tail at -Z (-6.0):
  // If we build Lathe along y from -6.0 (tail) to +5.8 (nose) and rotate X by +PI/2:
  // y -> +z! So tail is at z = -6.0, nose is at z = +5.8!
  const fuselagePoints = [
    new THREE.Vector2(0.001, -6.1), // tail tip
    new THREE.Vector2(0.14, -5.85),
    new THREE.Vector2(0.36, -5.0),
    new THREE.Vector2(0.58, -3.9),
    new THREE.Vector2(0.72, -2.8),
    new THREE.Vector2(0.75, -1.5),
    new THREE.Vector2(0.75, 2.7),
    new THREE.Vector2(0.72, 3.65),
    new THREE.Vector2(0.62, 4.4),
    new THREE.Vector2(0.45, 5.0),
    new THREE.Vector2(0.24, 5.42),
    new THREE.Vector2(0.08, 5.64),
    new THREE.Vector2(0.001, 5.72), // nose radome tip
  ];

  const fuselageGeo = new THREE.LatheGeometry(fuselagePoints, radialSegs);
  // Flip V so v=0 is nose (+5.72) and v=1 is tail (-6.1) matching our livery canvas!
  const uvAttr = fuselageGeo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i++) {
    uvAttr.setY(i, 1 - uvAttr.getY(i));
  }
  uvAttr.needsUpdate = true;

  const liveryTex = createFuselageLiveryTexture(maxAnisotropy);
  const tailTex = createTailfinTexture(maxAnisotropy);
  disposables.push(fuselageGeo, liveryTex, tailTex);

  const fuselageMat = new THREE.MeshPhysicalMaterial({
    map: liveryTex,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  disposables.push(fuselageMat);

  const fuselageMesh = new THREE.Mesh(fuselageGeo, fuselageMat);
  fuselageMesh.rotation.x = Math.PI / 2;
  fuselageMesh.castShadow = true;
  fuselageMesh.receiveShadow = true;
  root.add(fuselageMesh);

  // High-resolution circular official logo textures (zero aspect distortion, zero mirroring)
  const tailLogoDecal = createCircularLogoCanvasTexture(maxAnisotropy, 0);
  const starboardFuselageLogoDecal = createCircularLogoCanvasTexture(maxAnisotropy, Math.PI / 2);
  const portFuselageLogoDecal = createCircularLogoCanvasTexture(maxAnisotropy, -Math.PI / 2);
  disposables.push(
    tailLogoDecal.texture,
    starboardFuselageLogoDecal.texture,
    portFuselageLogoDecal.texture,
  );

  // Curved forward fuselage emblem patches (port & starboard, above cabin windows)
  const decalHeight = 0.44;
  const decalRadius = 0.757;
  const decalThetaLength = decalHeight / decalRadius; // 1:1 circular aspect on cylinder surface

  const starboardDecalGeo = new THREE.CylinderGeometry(
    decalRadius,
    decalRadius,
    decalHeight,
    24,
    1,
    true,
    Math.PI * 0.67 - decalThetaLength / 2,
    decalThetaLength,
  );
  const starboardDecalMat = new THREE.MeshPhysicalMaterial({
    map: starboardFuselageLogoDecal.texture,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const starboardDecal = new THREE.Mesh(starboardDecalGeo, starboardDecalMat);
  starboardDecal.rotation.x = Math.PI / 2;
  starboardDecal.position.z = 2.18;
  root.add(starboardDecal);

  const portDecalGeo = new THREE.CylinderGeometry(
    decalRadius,
    decalRadius,
    decalHeight,
    24,
    1,
    true,
    Math.PI * 1.33 - decalThetaLength / 2,
    decalThetaLength,
  );
  const portDecalMat = new THREE.MeshPhysicalMaterial({
    map: portFuselageLogoDecal.texture,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const portDecal = new THREE.Mesh(portDecalGeo, portDecalMat);
  portDecal.rotation.x = Math.PI / 2;
  portDecal.position.z = 2.18;
  root.add(portDecal);
  disposables.push(starboardDecalGeo, starboardDecalMat, portDecalGeo, portDecalMat);

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const applyOfficialLogo = () => {
      if (img.naturalWidth > 0) {
        tailLogoDecal.paint(img);
        starboardFuselageLogoDecal.paint(img);
        portFuselageLogoDecal.paint(img);
      }
    };
    img.onload = applyOfficialLogo;
    img.src = MEDIA.officialLogoPath;
    if (img.complete && img.naturalWidth > 0) {
      applyOfficialLogo();
    }
  }

  // 2. Cockpit Panoramic Windscreen Wrap (glossy tinted aviation glass)
  const cockpitMat = new THREE.MeshPhysicalMaterial({
    color: 0x050e1c,
    roughness: 0.06,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  disposables.push(cockpitMat);

  const windscreenGeo = new THREE.CylinderGeometry(
    0.44,
    0.6,
    0.48,
    24,
    1,
    true,
    -Math.PI * 0.36,
    Math.PI * 0.72,
  );
  disposables.push(windscreenGeo);
  const windscreen = new THREE.Mesh(windscreenGeo, cockpitMat);
  windscreen.position.set(0, 0.25, 4.72);
  windscreen.rotation.x = Math.PI / 2 - 0.18;
  root.add(windscreen);

  // 3. Belly Wing-Root Aerodynamic Fairing
  const navyMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a33,
    roughness: 0.28,
    metalness: 0.32,
    clearcoat: 0.65,
  });
  const wingSilverMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3e8ef,
    roughness: 0.26,
    metalness: 0.42,
    clearcoat: 0.5,
  });
  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xc6a45b,
    roughness: 0.22,
    metalness: 0.88,
    clearcoat: 0.4,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x263140,
    roughness: 0.38,
    metalness: 0.86,
  });
  const brushedAluminumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd3de,
    roughness: 0.2,
    metalness: 0.92,
  });
  disposables.push(navyMetalMat, wingSilverMat, goldTrimMat, titaniumMat, brushedAluminumMat);

  const fairingGeo = new THREE.SphereGeometry(0.74, smallSegs, smallSegs);
  fairingGeo.scale(1.08, 0.42, 2.75);
  disposables.push(fairingGeo);
  const fairing = new THREE.Mesh(fairingGeo, navyMetalMat);
  fairing.position.set(0, -0.52, 0.3);
  root.add(fairing);

  // 4. Swept Supercritical Main Wings (Left & Right) + Upturned Blended Winglets
  const createWingHalf = (side: 1 | -1) => {
    const wingGroup = new THREE.Group();

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 1.45);
    wingShape.lineTo(side * 5.65, -1.65);
    wingShape.lineTo(side * 5.75, -2.25);
    wingShape.lineTo(side * 2.2, -1.25);
    wingShape.lineTo(0, -1.1);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    wingGeo.rotateX(Math.PI / 2);
    disposables.push(wingGeo);

    const wingMesh = new THREE.Mesh(wingGeo, wingSilverMat);
    wingMesh.castShadow = true;
    wingMesh.receiveShadow = true;
    wingGroup.add(wingMesh);

    // Subtle brushed gold leading-edge strip accent
    const edgeGeo = new THREE.BoxGeometry(0.05, 0.06, 6.25);
    disposables.push(edgeGeo);
    const leadingAccent = new THREE.Mesh(edgeGeo, brushedAluminumMat);
    leadingAccent.position.set(side * 2.84, -0.06, -0.1);
    leadingAccent.rotation.y = side * -1.07;
    wingGroup.add(leadingAccent);

    // Blended upturned winglet painted in Navy + Gold tip
    const wingletShape = new THREE.Shape();
    wingletShape.moveTo(0, 0);
    wingletShape.lineTo(0.88, -0.58);
    wingletShape.lineTo(0.88, -0.92);
    wingletShape.lineTo(0, -0.55);
    wingletShape.closePath();

    const wingletGeo = new THREE.ExtrudeGeometry(wingletShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    disposables.push(wingletGeo);

    const winglet = new THREE.Mesh(wingletGeo, navyMetalMat);
    winglet.position.set(side * 5.65, -0.04, -1.72);
    winglet.rotation.y = Math.PI / 2;
    winglet.rotation.z = Math.PI / 2 - 0.18;
    winglet.rotation.x = side * -0.22;
    wingGroup.add(winglet);

    // Gold tip trim on winglet
    const tipGeo = new THREE.BoxGeometry(0.09, 0.28, 0.42);
    disposables.push(tipGeo);
    const tipTrim = new THREE.Mesh(tipGeo, goldTrimMat);
    tipTrim.position.set(side * 5.83, 0.72, -2.18);
    tipTrim.rotation.z = side * -0.22;
    wingGroup.add(tipTrim);

    // Wingtip Navigation Light (Port = Red, Starboard = Green)
    const navLightGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const navLightMat = new THREE.MeshStandardMaterial({
      color: side === 1 ? 0x22c55e : 0xef4444,
      emissive: side === 1 ? 0x16a34a : 0xdc2626,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    disposables.push(navLightGeo, navLightMat);
    const navLight = new THREE.Mesh(navLightGeo, navLightMat);
    navLight.position.set(side * 5.72, 0.02, -1.8);
    wingGroup.add(navLight);

    // Flap track fairings underneath wing (3 realistic aerodynamic canoes)
    const canoeGeo = new THREE.CapsuleGeometry(0.045, 0.55, 6, 10);
    canoeGeo.rotateX(Math.PI / 2);
    disposables.push(canoeGeo);
    [1.6, 2.85, 4.1].forEach((offsetX, idx) => {
      const canoe = new THREE.Mesh(canoeGeo, wingSilverMat);
      canoe.position.set(side * offsetX, -0.18, -1.18 - idx * 0.22);
      wingGroup.add(canoe);
    });

    // Subtle upward dihedral angle
    wingGroup.position.set(side * 0.55, -0.26, 0.45);
    wingGroup.rotation.z = side * 0.065;
    return wingGroup;
  };

  root.add(createWingHalf(1));
  root.add(createWingHalf(-1));

  // 5. Twin Under-Wing High-Bypass Turbofan Engines
  const createEngine = (side: 1 | -1) => {
    const engGroup = new THREE.Group();

    // Aerodynamic engine pylon connecting nacelle to wing
    const pylonGeo = new THREE.BoxGeometry(0.14, 0.42, 1.35);
    disposables.push(pylonGeo);
    const pylon = new THREE.Mesh(pylonGeo, wingSilverMat);
    pylon.position.set(0, 0.34, -0.15);
    engGroup.add(pylon);

    // Sculpted cowling via LatheGeometry
    const cowlPts = [
      new THREE.Vector2(0.32, -0.85),
      new THREE.Vector2(0.42, -0.45),
      new THREE.Vector2(0.47, 0.05),
      new THREE.Vector2(0.45, 0.62),
      new THREE.Vector2(0.4, 0.85),
      new THREE.Vector2(0.35, 0.82),
      new THREE.Vector2(0.36, 0.45),
    ];
    const cowlGeo = new THREE.LatheGeometry(cowlPts, smallSegs);
    cowlGeo.rotateX(Math.PI / 2);
    disposables.push(cowlGeo);
    const cowlMesh = new THREE.Mesh(cowlGeo, navyMetalMat);
    cowlMesh.castShadow = true;
    engGroup.add(cowlMesh);

    // Brushed metallic intake lip ring
    const lipGeo = new THREE.TorusGeometry(0.39, 0.048, 12, smallSegs);
    disposables.push(lipGeo);
    const lipMesh = new THREE.Mesh(lipGeo, brushedAluminumMat);
    lipMesh.position.z = 0.84;
    engGroup.add(lipMesh);

    // Gold pinstripe ring around engine cowling
    const bandGeo = new THREE.CylinderGeometry(0.472, 0.466, 0.08, smallSegs, 1, true);
    bandGeo.rotateX(Math.PI / 2);
    disposables.push(bandGeo);
    const bandMesh = new THREE.Mesh(bandGeo, goldTrimMat);
    bandMesh.position.z = 0.38;
    engGroup.add(bandMesh);

    // Spinning titanium fan assembly + spiral spinner cone
    const fanHub = new THREE.Group();
    fanHub.position.z = 0.52;
    const spinnerGeo = new THREE.ConeGeometry(0.12, 0.28, 16);
    spinnerGeo.rotateX(Math.PI / 2);
    disposables.push(spinnerGeo);
    const spinner = new THREE.Mesh(spinnerGeo, titaniumMat);
    spinner.position.z = 0.08;
    fanHub.add(spinner);

    const bladeGeo = new THREE.BoxGeometry(0.055, 0.32, 0.015);
    disposables.push(bladeGeo);
    const bladeCount = quality === 'high' ? 14 : 8;
    for (let b = 0; b < bladeCount; b++) {
      const angle = (b / bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, titaniumMat);
      blade.position.set(Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, 0);
      blade.rotation.z = angle + Math.PI / 2;
      blade.rotation.y = 0.35;
      fanHub.add(blade);
    }
    engGroup.add(fanHub);
    fanBlades.push(fanHub);

    // Core hot exhaust nozzle cone
    const exhaustGeo = new THREE.CylinderGeometry(0.24, 0.14, 0.56, smallSegs);
    exhaustGeo.rotateX(Math.PI / 2);
    disposables.push(exhaustGeo);
    const exhaust = new THREE.Mesh(exhaustGeo, titaniumMat);
    exhaust.position.z = -1.04;
    engGroup.add(exhaust);

    engGroup.position.set(side * 2.28, -0.58, 0.72);
    return engGroup;
  };

  root.add(createEngine(1));
  root.add(createEngine(-1));

  // 6. Vertical Stabilizer (Tailfin with Navy + Gold Academy Livery)
  const tailMat = new THREE.MeshPhysicalMaterial({
    map: tailTex,
    roughness: 0.24,
    metalness: 0.25,
    clearcoat: 0.8,
  });
  disposables.push(tailMat);

  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(1.85, 0);
  finShape.lineTo(0.75, 2.38);
  finShape.lineTo(-0.08, 2.38);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  // Normalize UVs onto 0..1 across fin silhouette so tailTex maps cleanly
  const finPos = finGeo.attributes.position;
  const finUv = finGeo.attributes.uv;
  for (let i = 0; i < finPos.count; i++) {
    const x = finPos.getX(i);
    const y = finPos.getY(i);
    finUv.setXY(i, (x + 0.15) / 2.1, y / 2.5);
  }
  finUv.needsUpdate = true;
  disposables.push(finGeo);

  const tailFin = new THREE.Mesh(finGeo, tailMat);
  tailFin.rotation.y = Math.PI / 2;
  tailFin.position.set(-0.065, 0.34, -3.72);
  tailFin.castShadow = true;
  root.add(tailFin);

  // Official circular Ave Maria Aviation Academy emblem mounted flush on both sides of the tailfin
  const tailBadgeGeo = new THREE.CircleGeometry(0.47, 48);
  const tailBadgeMat = new THREE.MeshPhysicalMaterial({
    map: tailLogoDecal.texture,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.22,
    metalness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  disposables.push(tailBadgeGeo, tailBadgeMat);

  const starboardTailBadge = new THREE.Mesh(tailBadgeGeo, tailBadgeMat);
  starboardTailBadge.position.set(0.106, 1.49, -4.37);
  starboardTailBadge.rotation.y = Math.PI / 2;
  root.add(starboardTailBadge);

  const portTailBadge = new THREE.Mesh(tailBadgeGeo, tailBadgeMat);
  portTailBadge.position.set(-0.106, 1.49, -4.37);
  portTailBadge.rotation.y = -Math.PI / 2;
  root.add(portTailBadge);

  // 7. Swept Horizontal Stabilizers (Tailplane)
  const createTailplane = (side: 1 | -1) => {
    const stabShape = new THREE.Shape();
    stabShape.moveTo(0, 0.65);
    stabShape.lineTo(side * 2.1, -0.55);
    stabShape.lineTo(side * 2.15, -0.92);
    stabShape.lineTo(0, -0.45);
    stabShape.closePath();

    const stabGeo = new THREE.ExtrudeGeometry(stabShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    stabGeo.rotateX(Math.PI / 2);
    disposables.push(stabGeo);

    const stab = new THREE.Mesh(stabGeo, wingSilverMat);
    stab.position.set(side * 0.25, 0.18, -4.92);
    stab.rotation.z = side * 0.08;
    return stab;
  };
  root.add(createTailplane(1));
  root.add(createTailplane(-1));

  // 8. Tail Anti-Collision Beacon
  const tailBeaconGeo = new THREE.SphereGeometry(0.05, 10, 10);
  const tailBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.8,
  });
  disposables.push(tailBeaconGeo, tailBeaconMat);
  const tailBeacon = new THREE.Mesh(tailBeaconGeo, tailBeaconMat);
  tailBeacon.position.set(0, 0.12, -6.1);
  root.add(tailBeacon);

  return {
    group: root,
    fanBlades,
    dispose: () => {
      disposables.forEach((item) => item.dispose());
    },
  };
}
