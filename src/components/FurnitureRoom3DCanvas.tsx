"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FabricPack, SurfacePack } from "@/data/finishPacks";

export interface FurnitureRoom3DCanvasProps {
  model: "dining" | "console" | "lounge";
  surfacePack: SurfacePack;
  fabricPack: FabricPack;
  lighting: "day" | "evening" | "gallery";
  exploded: boolean;
  autoRotate: boolean;
}

/** Generate high-aesthetic procedural CanvasTexture for marble, wood grain, or travertine */
function createSurfaceTexture(pack: SurfacePack): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = pack.hex;
  ctx.fillRect(0, 0, size, size);

  if (pack.kind === "marble") {
    // Organic diagonal mineral veining
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      const startX = ((i * 73) % (size + 120)) - 60;
      let x = startX;
      let y = 0;
      ctx.moveTo(x, y);
      for (let s = 0; s < 14; s++) {
        x += Math.sin(s * 0.7 + i * 1.4) * 26 + 10;
        y += size / 13;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pack.accent;
      ctx.globalAlpha = i % 3 === 0 ? 0.42 : 0.16;
      ctx.lineWidth = i % 4 === 0 ? 5.5 : 1.8;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (pack.kind === "wood") {
    // Fine longitudinal timber grain
    for (let y = 0; y < size; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 32) {
        const wave = Math.sin(x * 0.015 + y * 0.05) * 4.5 + Math.cos(y * 0.09) * 1.5;
        ctx.lineTo(x, y + wave);
      }
      ctx.strokeStyle = pack.accent;
      ctx.globalAlpha = y % 9 === 0 ? 0.24 : 0.09;
      ctx.lineWidth = y % 12 === 0 ? 2.2 : 1.1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else {
    // Travertine linear porous stone texture
    for (let i = 0; i < 240; i++) {
      const rx = (i * 197) % size;
      const ry = (i * 83) % size;
      const rw = 16 + (i % 48);
      const rh = 1.5 + (i % 3);
      ctx.fillStyle = pack.accent;
      ctx.globalAlpha = 0.08 + (i % 5) * 0.025;
      ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Generate subtle woven bouclé / velvet / leather texture */
function createFabricTexture(pack: FabricPack): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = pack.hex;
  ctx.fillRect(0, 0, size, size);

  const step = pack.kind === "boucle" ? 6 : 10;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const bright = (x * 7 + y * 13) % 2 === 0;
      ctx.fillStyle = bright ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(x, y, step * 0.65, step * 0.65);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/** Warm oak parquet floor texture */
function createParquetTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#5c4636";
  ctx.fillRect(0, 0, size, size);

  const plankH = 64;
  for (let row = 0; row < size / plankH; row++) {
    const offset = row % 2 === 0 ? 0 : 128;
    for (let col = -1; col < 3; col++) {
      const shade = ((row * 3 + col * 5) % 4) * 5;
      ctx.fillStyle = `rgb(${112 + shade}, ${88 + shade}, ${66 + shade})`;
      ctx.fillRect(col * 256 + offset + 2, row * plankH + 2, 252, plankH - 4);
      ctx.strokeStyle = "rgba(40,26,18,0.16)";
      ctx.lineWidth = 1;
      for (let g = 8; g < plankH; g += 12) {
        ctx.beginPath();
        ctx.moveTo(col * 256 + offset + 4, row * plankH + g);
        ctx.lineTo(col * 256 + offset + 250, row * plankH + g);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

/** Minimalist framed abstract wall art */
function createWallArtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#efeae1";
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = "#2b2420";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 130, 68, 0.2, Math.PI * 1.45);
  ctx.stroke();
  ctx.fillStyle = "#9e7c56";
  ctx.beginPath();
  ctx.ellipse(140, 210, 54, 34, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1d1816";
  ctx.beginPath();
  ctx.arc(98, 195, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      });
    }
  });
}

/** Sculpted curved bouclé designer chair */
function buildChair(
  fabricMat: THREE.MeshStandardMaterial,
  woodMat: THREE.MeshStandardMaterial
): THREE.Group {
  const g = new THREE.Group();

  // Cushion seat
  const seatGeo = new THREE.CylinderGeometry(0.28, 0.27, 0.085, 24);
  seatGeo.scale(1.06, 1, 1.0);
  const seat = new THREE.Mesh(seatGeo, fabricMat);
  seat.position.y = 0.46;
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  // Curved backrest
  const backGeo = new THREE.TorusGeometry(0.28, 0.085, 16, 28, Math.PI * 1.08);
  backGeo.rotateX(Math.PI / 2);
  backGeo.rotateY(Math.PI * 0.96);
  backGeo.scale(1.04, 1.55, 0.85);
  const back = new THREE.Mesh(backGeo, fabricMat);
  back.position.set(0, 0.72, -0.1);
  back.castShadow = true;
  g.add(back);

  // 4 tapered wooden legs
  const legGeo = new THREE.CylinderGeometry(0.025, 0.017, 0.46, 12);
  [
    [-0.2, 0.2],
    [0.2, 0.2],
    [-0.21, -0.2],
    [0.21, -0.2],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.23, lz);
    leg.castShadow = true;
    g.add(leg);
  });

  // Back support posts
  const postGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10);
  [-0.14, 0.14].forEach((px) => {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(px, 0.62, -0.24);
    post.rotation.x = -0.15;
    g.add(post);
  });

  return g;
}

/** Build the 3 hero furniture scenes with separable explode groups */
function buildFurnitureModel(
  model: "dining" | "console" | "lounge",
  surfaceMat: THREE.MeshStandardMaterial,
  fabricMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial,
  accentWoodMat: THREE.MeshStandardMaterial
) {
  const root = new THREE.Group();
  const topGroup = new THREE.Group();
  const baseGroup = new THREE.Group();
  const companionsGroup = new THREE.Group();
  const decorGroup = new THREE.Group();

  if (model === "dining") {
    // Oval monolith tabletop
    const topGeo = new THREE.CylinderGeometry(1.18, 1.16, 0.08, 48);
    topGeo.scale(1.22, 1, 0.66);
    const tabletop = new THREE.Mesh(topGeo, surfaceMat);
    tabletop.position.y = 0.78;
    tabletop.castShadow = true;
    tabletop.receiveShadow = true;
    topGroup.add(tabletop);

    // Subtle brass under-bezel
    const bezelGeo = new THREE.CylinderGeometry(1.12, 1.1, 0.025, 48);
    bezelGeo.scale(1.22, 1, 0.66);
    const bezel = new THREE.Mesh(bezelGeo, brassMat);
    bezel.position.y = 0.73;
    topGroup.add(bezel);

    // Dual fluted pedestal columns
    [-0.68, 0.68].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.72, 24), surfaceMat);
      col.position.set(px, 0.38, 0);
      col.castShadow = true;
      col.receiveShadow = true;
      baseGroup.add(col);

      // Vertical flutes around column
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const rib = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8),
          surfaceMat
        );
        rib.position.set(px + Math.cos(a) * 0.24, 0.38, Math.sin(a) * 0.24);
        baseGroup.add(rib);
      }

      // Brushed brass plinth base collar
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.285, 0.295, 0.045, 32),
        brassMat
      );
      plinth.position.set(px, 0.022, 0);
      baseGroup.add(plinth);
    });

    // 4 Designer curved chairs around table
    const placements = [
      { x: -0.58, z: 0.94, rotY: Math.PI },
      { x: 0.58, z: 0.94, rotY: Math.PI },
      { x: -0.58, z: -0.94, rotY: 0 },
      { x: 0.58, z: -0.94, rotY: 0 },
    ];
    placements.forEach((p) => {
      const chair = buildChair(fabricMat, accentWoodMat);
      chair.position.set(p.x, 0, p.z);
      chair.rotation.y = p.rotY;
      companionsGroup.add(chair);
    });

    // Center sculptural ceramic bowl
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.1, 0.11, 24),
      new THREE.MeshStandardMaterial({ color: "#e8e2d7", roughness: 0.35 })
    );
    bowl.position.set(0, 0.875, 0);
    bowl.castShadow = true;
    decorGroup.add(bowl);
  } else if (model === "console") {
    // 220 cm architectural fluted console cabinet
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.58, 0.5), surfaceMat);
    cabinet.position.y = 0.6;
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    baseGroup.add(cabinet);

    // Top slab with overhang
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.06, 0.56), surfaceMat);
    topSlab.position.y = 0.92;
    topSlab.castShadow = true;
    topGroup.add(topSlab);

    // Fluted door slats & brass handles
    for (let x = -1.06; x <= 1.06; x += 0.09) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.52, 0.02), surfaceMat);
      slat.position.set(x, 0.6, 0.255);
      baseGroup.add(slat);
    }
    [-0.36, 0.36].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 12), brassMat);
      handle.position.set(hx, 0.62, 0.28);
      baseGroup.add(handle);
    });

    // Sculpted round legs
    [-0.9, 0.9].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.32, 20), accentWoodMat);
      leg.position.set(lx, 0.16, 0);
      leg.castShadow = true;
      companionsGroup.add(leg);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 20), brassMat);
      foot.position.set(lx, 0.02, 0);
      companionsGroup.add(foot);
    });

    // Ceramic vase & art book stack
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.01, 0),
          new THREE.Vector2(0.11, 0.02),
          new THREE.Vector2(0.16, 0.16),
          new THREE.Vector2(0.09, 0.34),
          new THREE.Vector2(0.12, 0.42),
        ],
        24
      ),
      fabricMat
    );
    vase.position.set(-0.68, 0.95, 0);
    vase.castShadow = true;
    decorGroup.add(vase);

    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.05, 0.26),
      new THREE.MeshStandardMaterial({ color: "#2b2522", roughness: 0.7 })
    );
    book.position.set(0.62, 0.975, 0.02);
    decorGroup.add(book);
  } else {
    // LOUNGE: Architectural tufted Sedir sofa + Masif Live-Edge Coffee Table
    // Coffee table top
    const cTopGeo = new THREE.CylinderGeometry(0.68, 0.66, 0.065, 36);
    cTopGeo.scale(1.3, 1, 0.76);
    const cTop = new THREE.Mesh(cTopGeo, surfaceMat);
    cTop.position.set(0, 0.42, 0.72);
    cTop.castShadow = true;
    cTop.receiveShadow = true;
    topGroup.add(cTop);

    // X Metal / Brass base tucked flush beneath coffee table slab (bottom at y=0.388)
    const xBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.042, 0.06), brassMat);
    xBar1.position.set(0, 0.205, 0.72);
    xBar1.rotation.z = 0.56;
    baseGroup.add(xBar1);
    const xBar2 = xBar1.clone();
    xBar2.rotation.z = -0.56;
    baseGroup.add(xBar2);
    const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.52), brassMat);
    baseFoot.position.set(0, 0.015, 0.72);
    baseGroup.add(baseFoot);

    // Tufted Sedir Sofa behind coffee table
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.86), accentWoodMat);
    sofaBase.position.set(0, 0.2, -0.66);
    sofaBase.castShadow = true;
    companionsGroup.add(sofaBase);

    // Side wood panels
    [-1.13, 1.13].forEach((sx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.86), surfaceMat);
      panel.position.set(sx, 0.46, -0.66);
      panel.castShadow = true;
      companionsGroup.add(panel);
    });

    // Upholstered seat & vertical tufted backrest channels
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.22, 0.82), fabricMat);
    cushion.position.set(0, 0.38, -0.64);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    companionsGroup.add(cushion);

    for (let i = -5; i <= 5; i++) {
      const channel = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.092, 0.44, 6, 12),
        fabricMat
      );
      channel.position.set(i * 0.19, 0.74, -0.96);
      channel.rotation.x = -0.1;
      channel.castShadow = true;
      companionsGroup.add(channel);
    }

    // 4 tapered sofa legs
    [
      [-1.02, -0.32],
      [1.02, -0.32],
      [-1.02, -0.98],
      [1.02, -0.98],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.14, 12), brassMat);
      leg.position.set(lx, 0.07, lz);
      companionsGroup.add(leg);
    });

    // Small ceramic tray on coffee table
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.03, 24),
      new THREE.MeshStandardMaterial({ color: "#ece6dc", roughness: 0.3 })
    );
    tray.position.set(0.12, 0.47, 0.72);
    decorGroup.add(tray);
  }

  root.add(topGroup, baseGroup, companionsGroup, decorGroup);

  return {
    root,
    parts: { topGroup, baseGroup, companionsGroup, decorGroup },
    explodeOffsets: {
      topGroup: new THREE.Vector3(0, 0.58, 0),
      baseGroup: new THREE.Vector3(0, 0, 0),
      companionsGroup: new THREE.Vector3(0, 0, model === "dining" ? 0 : -0.35),
      decorGroup: new THREE.Vector3(0, 1.05, 0),
    },
  };
}

export default function FurnitureRoom3DCanvas({
  model,
  surfacePack,
  fabricPack,
  lighting,
  exploded,
  autoRotate,
}: FurnitureRoom3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ exploded, autoRotate, model });
  stateRef.current = { exploded, autoRotate, model };

  const matRefs = useRef<{
    surface?: THREE.MeshStandardMaterial;
    fabric?: THREE.MeshStandardMaterial;
    accentWood?: THREE.MeshStandardMaterial;
  }>({});

  const lightRefs = useRef<{
    scene?: THREE.Scene;
    hemi?: THREE.HemisphereLight;
    key?: THREE.DirectionalLight;
    pendant?: THREE.PointLight;
    bulb?: THREE.MeshStandardMaterial;
  }>({});

  // Live surface pack swap (zero WebGL rebuild!)
  useEffect(() => {
    const mat = matRefs.current.surface;
    if (!mat) return;
    const prevMap = mat.map;
    mat.map = createSurfaceTexture(surfacePack);
    mat.color.set("#ffffff");
    mat.roughness = surfacePack.roughness;
    mat.metalness = surfacePack.metalness;
    mat.needsUpdate = true;
    if (prevMap) prevMap.dispose();

    if (matRefs.current.accentWood) {
      matRefs.current.accentWood.color.set(
        surfacePack.kind === "wood" ? surfacePack.hex : "#6c4e36"
      );
    }
  }, [surfacePack]);

  // Live fabric pack swap (zero WebGL rebuild!)
  useEffect(() => {
    const mat = matRefs.current.fabric;
    if (!mat) return;
    const prevMap = mat.map;
    mat.map = createFabricTexture(fabricPack);
    mat.color.set("#ffffff");
    mat.roughness = fabricPack.roughness;
    mat.needsUpdate = true;
    if (prevMap) prevMap.dispose();
  }, [fabricPack]);

  // Live room lighting atmosphere swap
  useEffect(() => {
    const { scene, hemi, key, pendant, bulb } = lightRefs.current;
    if (!scene || !hemi || !key || !pendant || !bulb) return;

    if (lighting === "day") {
      scene.background = new THREE.Color("#2a2623");
      hemi.intensity = 1.05;
      key.intensity = 2.4;
      key.color.set("#fff4df");
      pendant.intensity = 0.9;
      bulb.emissiveIntensity = 1.2;
    } else if (lighting === "evening") {
      scene.background = new THREE.Color("#141214");
      hemi.intensity = 0.38;
      key.intensity = 0.85;
      key.color.set("#ffd9a6");
      pendant.intensity = 4.6;
      bulb.emissiveIntensity = 3.2;
    } else {
      // gallery
      scene.background = new THREE.Color("#111216");
      hemi.intensity = 0.65;
      key.intensity = 2.8;
      key.color.set("#f7f4ee");
      pendant.intensity = 2.2;
      bulb.emissiveIntensity = 1.8;
    }
  }, [lighting]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#2a2623");
    scene.fog = new THREE.FogExp2("#1d1a18", 0.055);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(2.9, 1.95, 3.85);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.05).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 8.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(0, 0.62, 0);

    // Room Lighting
    const hemi = new THREE.HemisphereLight("#f5e8d2", "#3a2d24", 1.05);
    scene.add(hemi);

    const key = new THREE.DirectionalLight("#fff4df", 2.4);
    key.position.set(4.5, 6.2, 4.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 16;
    key.shadow.camera.left = -4;
    key.shadow.camera.right = 4;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -4;
    scene.add(key);

    const pendant = new THREE.PointLight("#ffd699", 0.9, 10, 1.5);
    pendant.position.set(0, 2.35, 0);
    scene.add(pendant);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: "#fff7e2",
      emissive: "#ffcf85",
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });

    lightRefs.current = { scene, hemi, key, pendant, bulb: bulbMat };

    // --- Architectural Home Room Environment ---
    const roomGroup = new THREE.Group();

    // Warm oak parquet floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({
        map: createParquetTexture(),
        roughness: 0.65,
        metalness: 0.04,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    roomGroup.add(floor);

    // Woven cream area rug beneath hero furniture
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.022, 3.2),
      new THREE.MeshStandardMaterial({ color: "#dad1c2", roughness: 0.96 })
    );
    rug.position.y = 0.011;
    rug.receiveShadow = true;
    roomGroup.add(rug);

    // Architectural warm plaster back wall
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(11, 4.4, 0.2),
      new THREE.MeshStandardMaterial({ color: "#3d3632", roughness: 0.88 })
    );
    backWall.position.set(0, 2.2, -2.15);
    backWall.receiveShadow = true;
    roomGroup.add(backWall);

    // Vertical fluted timber accent slats on back wall
    const slatMat = new THREE.MeshStandardMaterial({ color: "#5e432e", roughness: 0.62 });
    for (let sx = -3.4; sx <= -1.2; sx += 0.14) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.2, 0.06), slatMat);
      slat.position.set(sx, 2.1, -2.02);
      roomGroup.add(slat);
    }

    // Minimalist framed abstract wall art
    const artFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.4, 0.06),
      new THREE.MeshStandardMaterial({ color: "#171412", roughness: 0.4, metalness: 0.3 })
    );
    artFrame.position.set(0.15, 1.88, -2.03);
    roomGroup.add(artFrame);
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 1.28),
      new THREE.MeshStandardMaterial({ map: createWallArtTexture(), roughness: 0.75 })
    );
    artCanvas.position.set(0.15, 1.88, -1.995);
    roomGroup.add(artCanvas);

    // Brass hanging pendant chandelier
    const brassMat = new THREE.MeshStandardMaterial({
      color: "#d4af37",
      metalness: 0.92,
      roughness: 0.22,
    });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 12), brassMat);
    rod.position.set(0, 3.2, 0);
    roomGroup.add(rod);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.035, 0.05), brassMat);
    bar.position.set(0, 2.5, 0);
    roomGroup.add(bar);
    [-0.48, 0, 0.48].forEach((bx) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 16), bulbMat);
      bulb.position.set(bx, 2.41, 0);
      roomGroup.add(bulb);
    });

    // Architectural corner ceramic planter
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.17, 0.48, 22),
      new THREE.MeshStandardMaterial({ color: "#e0d8cc", roughness: 0.45 })
    );
    pot.position.set(2.55, 0.24, -1.45);
    pot.castShadow = true;
    roomGroup.add(pot);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.032, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: "#4d3828", roughness: 0.9 })
    );
    stem.position.set(2.55, 0.8, -1.45);
    roomGroup.add(stem);
    const leafMat = new THREE.MeshStandardMaterial({ color: "#4d5f47", roughness: 0.72 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), leafMat);
      leaf.scale.set(1.2, 0.45, 0.85);
      leaf.position.set(2.55 + Math.cos(a) * 0.16, 1.18 + (i % 2) * 0.14, -1.45 + Math.sin(a) * 0.16);
      roomGroup.add(leaf);
    }

    scene.add(roomGroup);

    // --- Hero Furniture Materials ---
    const surfaceMat = new THREE.MeshStandardMaterial({
      map: createSurfaceTexture(surfacePack),
      color: "#ffffff",
      roughness: surfacePack.roughness,
      metalness: surfacePack.metalness,
      envMapIntensity: 1.15,
    });
    const fabricMat = new THREE.MeshStandardMaterial({
      map: createFabricTexture(fabricPack),
      color: "#ffffff",
      roughness: fabricPack.roughness,
      metalness: 0.02,
    });
    const accentWoodMat = new THREE.MeshStandardMaterial({
      color: surfacePack.kind === "wood" ? surfacePack.hex : "#6c4e36",
      roughness: 0.55,
      metalness: 0.04,
    });
    matRefs.current = { surface: surfaceMat, fabric: fabricMat, accentWood: accentWoodMat };

    const built = buildFurnitureModel(model, surfaceMat, fabricMat, brassMat, accentWoodMat);
    scene.add(built.root);

    const zero = new THREE.Vector3(0, 0, 0);
    const targetVec = new THREE.Vector3();
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      if (s.autoRotate) {
        built.root.rotation.y += 0.0022;
      }

      const partEntries = Object.entries(built.parts) as [string, THREE.Group][];
      for (const [id, grp] of partEntries) {
        const expOffset = (built.explodeOffsets as Record<string, THREE.Vector3>)[id];
        if (s.exploded && expOffset) {
          targetVec.copy(expOffset);
          if (id === "topGroup" || id === "decorGroup") {
            targetVec.y += Math.sin(t * 1.4) * 0.03;
          }
        } else {
          targetVec.copy(zero);
        }
        grp.position.lerp(targetVec, 0.08);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeObject3D(scene);
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [model]); // Rebuild room only when switching dining/console/lounge; packs & lights update live!

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
      aria-label="ALPLE 3D Mobilya Ev Ortamı Önizleme"
    />
  );
}
