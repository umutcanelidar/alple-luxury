"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface Diamond3DCanvasProps {
  piece: "ring" | "bracelet";
  mode: "inspect" | "tryon";
  exploded: boolean;
  selectedPartId: string | null;
  metalHex: string;
  skinHex: string;
  nailHex: string;
  autoRotate: boolean;
}

/** Custom faceted brilliant-cut diamond using Lathe + flat-shaded radial facets */
function createDiamondGeometry(radius = 0.42, height = 0.48): THREE.BufferGeometry {
  // Profile from culet (bottom tip) -> girdle -> crown -> table
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -height * 0.62),
    new THREE.Vector2(radius * 0.96, 0.0),
    new THREE.Vector2(radius, height * 0.045),
    new THREE.Vector2(radius * 0.62, height * 0.34),
    new THREE.Vector2(0.001, height * 0.345),
  ];
  const lathe = new THREE.LatheGeometry(profile, 16);
  const nonIndexed = lathe.toNonIndexed();
  lathe.dispose();
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

/** Dispose all geometries & materials under an object recursively */
function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

/** Build a sculpted, minimalist 3D forearm + wrist + palm + fingers + glossy nails */
function buildSculptedHand(
  skinMat: THREE.MeshStandardMaterial,
  nailMat: THREE.MeshPhysicalMaterial
): {
  handGroup: THREE.Group;
  ringMount: THREE.Group;
  braceletMount: THREE.Group;
} {
  const handGroup = new THREE.Group();

  // Tapered forearm & wrist along Z-axis (negative Z = arm back, positive Z = fingers)
  const armProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -3.6),
    new THREE.Vector2(0.72, -3.55),
    new THREE.Vector2(0.66, -2.5),
    new THREE.Vector2(0.56, -1.6),
    new THREE.Vector2(0.5, -0.85),
    new THREE.Vector2(0.47, -0.35),
    new THREE.Vector2(0.5, 0.25),
    new THREE.Vector2(0.01, 0.35),
  ];
  const armGeo = new THREE.LatheGeometry(armProfile, 32);
  armGeo.rotateX(Math.PI / 2);
  armGeo.scale(1.16, 0.78, 1);
  const armMesh = new THREE.Mesh(armGeo, skinMat);
  armMesh.castShadow = true;
  armMesh.receiveShadow = true;
  handGroup.add(armMesh);

  // Smooth carpal wrist bridge so forearm blends seamlessly into palm with zero gap
  const wristBridgeGeo = new THREE.SphereGeometry(0.56, 26, 22);
  wristBridgeGeo.scale(1.08, 0.62, 1.25);
  const wristBridge = new THREE.Mesh(wristBridgeGeo, skinMat);
  wristBridge.position.set(0, -0.01, 0.05);
  wristBridge.castShadow = true;
  wristBridge.receiveShadow = true;
  handGroup.add(wristBridge);

  // Palm body (smooth flattened sculpted oval)
  const palmGeo = new THREE.SphereGeometry(0.62, 28, 22);
  palmGeo.scale(1.06, 0.42, 1.18);
  const palm = new THREE.Mesh(palmGeo, skinMat);
  palm.position.set(0, -0.02, 0.56);
  palm.castShadow = true;
  palm.receiveShadow = true;
  handGroup.add(palm);

  // Wrist & bracelet mount: stays in XY plane so bracelet wraps CLEANLY around Z-axis forearm!
  const braceletMount = new THREE.Group();
  braceletMount.position.set(0, 0.0, -0.82);
  braceletMount.rotation.set(0, 0, 0);
  handGroup.add(braceletMount);

  // Helper to build tapered finger with subtle joint curvature + sculpted glossy nail
  const makeFinger = (
    x: number,
    zBase: number,
    len: number,
    rBase: number,
    rTip: number,
    spreadY: number,
    bendX = 0.06
  ) => {
    const fg = new THREE.Group();
    fg.position.set(x, -0.02, zBase);
    fg.rotation.y = spreadY;
    fg.rotation.x = bendX;

    // Knuckle blend
    const knGeo = new THREE.SphereGeometry(rBase * 1.02, 16, 14);
    const kn = new THREE.Mesh(knGeo, skinMat);
    fg.add(kn);

    // Proximal + Distal segments
    const fProfile: THREE.Vector2[] = [
      new THREE.Vector2(rBase * 0.98, 0),
      new THREE.Vector2(rBase * 0.93, len * 0.45),
      new THREE.Vector2(rBase * 0.87, len * 0.55),
      new THREE.Vector2(rTip * 1.08, len * 0.9),
      new THREE.Vector2(rTip * 0.72, len * 0.98),
      new THREE.Vector2(0.01, len * 1.02),
    ];
    const fGeo = new THREE.LatheGeometry(fProfile, 18);
    fGeo.rotateX(Math.PI / 2);
    fGeo.scale(1.0, 0.86, 1.0);
    const fMesh = new THREE.Mesh(fGeo, skinMat);
    fMesh.castShadow = true;
    fg.add(fMesh);

    // Glossy almond fingernail on top (+Y) of fingertip
    const nailGeo = new THREE.CapsuleGeometry(rTip * 0.62, rTip * 0.9, 6, 12);
    nailGeo.rotateX(Math.PI / 2);
    nailGeo.scale(1.02, 0.25, 1.0);
    const nail = new THREE.Mesh(nailGeo, nailMat);
    nail.position.set(0, rTip * 0.68, len * 0.92);
    nail.rotation.x = 0.08;
    fg.add(nail);

    handGroup.add(fg);
    return fg;
  };

  // Index, Middle, Ring, Pinky
  makeFinger(-0.42, 1.08, 1.12, 0.145, 0.105, -0.09, 0.08);
  makeFinger(-0.14, 1.16, 1.24, 0.15, 0.108, -0.02, 0.06);
  const ringFinger = makeFinger(0.15, 1.12, 1.14, 0.14, 0.1, 0.04, 0.07);
  makeFinger(0.41, 1.0, 0.9, 0.12, 0.088, 0.12, 0.1);

  // Thumb angled gracefully outward
  const thumb = makeFinger(-0.62, 0.42, 0.92, 0.165, 0.122, -0.58, 0.16);
  thumb.position.set(-0.56, -0.1, 0.36);

  // Ring mount sits right on the ring finger proximal phalanx
  const ringMount = new THREE.Group();
  ringMount.position.set(0, 0.0, 0.34);
  ringFinger.add(ringMount);

  return { handGroup, ringMount, braceletMount };
}

/** Build the 4-part explodable 2.40 ct GIA Solitaire Diamond Ring */
function buildRingParts(
  metalMat: THREE.MeshStandardMaterial,
  diamondMat: THREE.MeshPhysicalMaterial,
  coreMat: THREE.MeshStandardMaterial,
  accentMetalMat: THREE.MeshStandardMaterial
) {
  const root = new THREE.Group();

  // 1. Shank (Cathedral band + side pavé micro-diamonds)
  const shank = new THREE.Group();
  shank.name = "shank";
  const bandGeo = new THREE.TorusGeometry(0.92, 0.115, 24, 72);
  bandGeo.scale(1.0, 1.0, 1.22);
  const bandMesh = new THREE.Mesh(bandGeo, metalMat);
  bandMesh.castShadow = true;
  bandMesh.receiveShadow = true;
  shank.add(bandMesh);

  // Inner comfort-fit chamfer rings
  const innerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.025, 12, 64),
    accentMetalMat
  );
  innerRim.position.z = 0.08;
  shank.add(innerRim);
  const innerRim2 = innerRim.clone();
  innerRim2.position.z = -0.08;
  shank.add(innerRim2);

  // Pavé side accent diamonds along upper shoulders
  const sideGeo = createDiamondGeometry(0.068, 0.075);
  for (let i = -5; i <= 5; i++) {
    if (i === 0 || i === -1 || i === 1) continue;
    const angle = Math.PI / 2 + i * 0.16;
    const d = new THREE.Mesh(sideGeo, diamondMat);
    d.position.set(Math.cos(angle) * 1.03, Math.sin(angle) * 1.03, 0);
    d.rotation.z = angle - Math.PI / 2;
    shank.add(d);
  }

  // 2. Crown / 6-Prong Cathedral Basket
  const crown = new THREE.Group();
  crown.name = "crown";
  const basketCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.04, 16, 40),
    metalMat
  );
  basketCollar.rotation.x = Math.PI / 2;
  basketCollar.position.y = 1.08;
  crown.add(basketCollar);

  const upperCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.41, 0.032, 16, 40),
    metalMat
  );
  upperCollar.rotation.x = Math.PI / 2;
  upperCollar.position.y = 1.32;
  crown.add(upperCollar);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const prongGeo = new THREE.CylinderGeometry(0.038, 0.052, 0.56, 12);
    const prong = new THREE.Mesh(prongGeo, metalMat);
    prong.position.set(Math.cos(a) * 0.36, 1.3, Math.sin(a) * 0.36);
    prong.rotation.z = -Math.cos(a) * 0.28;
    prong.rotation.x = Math.sin(a) * 0.28;
    crown.add(prong);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), metalMat);
    tip.position.set(Math.cos(a) * 0.43, 1.54, Math.sin(a) * 0.43);
    crown.add(tip);
  }

  // 3. Center 2.40 ct Brilliant-Cut GIA Diamond
  const diamond = new THREE.Group();
  diamond.name = "diamond";
  const mainStone = new THREE.Mesh(createDiamondGeometry(0.46, 0.56), diamondMat);
  mainStone.position.y = 1.48;
  diamond.add(mainStone);

  // Subtle internal fire/refractive core for realistic sparkle
  const coreStone = new THREE.Mesh(createDiamondGeometry(0.24, 0.3), coreMat);
  coreStone.position.y = 1.48;
  diamond.add(coreStone);

  // 4. Inner GIA Laser-Engraved Seal & Floating Halo Collar
  const hallmark = new THREE.Group();
  hallmark.name = "hallmark";
  const sealRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.79, 0.018, 12, 64),
    accentMetalMat
  );
  hallmark.add(sealRing);

  const sealMedallion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.035, 24),
    accentMetalMat
  );
  sealMedallion.position.set(0, -0.78, 0);
  hallmark.add(sealMedallion);

  root.add(shank, crown, diamond, hallmark);

  return {
    root,
    parts: { shank, crown, diamond, hallmark },
    baseOffsets: {
      shank: new THREE.Vector3(0, 0, 0),
      crown: new THREE.Vector3(0, 0, 0),
      diamond: new THREE.Vector3(0, 0, 0),
      hallmark: new THREE.Vector3(0, 0, 0),
    },
    explodeOffsets: {
      shank: new THREE.Vector3(0, -0.35, 0),
      crown: new THREE.Vector3(0, 0.1, 0),
      diamond: new THREE.Vector3(0, 0.52, 0),
      hallmark: new THREE.Vector3(0, -0.82, 0.2),
    },
  };
}

/** Build the 4-part explodable 8.50 ct Imperial Su Yolu Tennis Bracelet */
function buildBraceletParts(
  metalMat: THREE.MeshStandardMaterial,
  diamondMat: THREE.MeshPhysicalMaterial,
  coreMat: THREE.MeshStandardMaterial,
  accentMetalMat: THREE.MeshStandardMaterial
) {
  const root = new THREE.Group();
  const count = 28;
  const rx = 1.24;
  const ry = 0.92;

  const links = new THREE.Group();
  links.name = "links";
  const stones = new THREE.Group();
  stones.name = "stones";
  const clasp = new THREE.Group();
  clasp.name = "clasp";
  const halo = new THREE.Group();
  halo.name = "halo";

  const stoneGeo = createDiamondGeometry(0.105, 0.13);
  const coreGeo = createDiamondGeometry(0.055, 0.07);
  const linkGeo = new THREE.BoxGeometry(0.22, 0.14, 0.22);
  const prongGeo = new THREE.CylinderGeometry(0.018, 0.02, 0.15, 8);

  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const x = Math.cos(theta) * rx;
    const y = Math.sin(theta) * ry;
    const normalAngle = Math.atan2(y / (ry * ry), x / (rx * rx));

    // Reserve front position (theta ~ PI/2) for the sculpted box clasp
    if (i === Math.round(count / 4)) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.3), metalMat);
      box.position.set(x, y, 0);
      box.rotation.z = normalAngle - Math.PI / 2;
      clasp.add(box);

      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.34), accentMetalMat);
      bar.position.set(x, y + 0.06, 0);
      bar.rotation.z = normalAngle - Math.PI / 2;
      clasp.add(bar);

      const latch = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 18), accentMetalMat);
      latch.position.set(x, y + 0.02, 0.16);
      clasp.add(latch);
      continue;
    }

    // 4-prong basket link
    const lg = new THREE.Group();
    lg.position.set(x, y, 0);
    lg.rotation.z = normalAngle - Math.PI / 2;
    const baseLink = new THREE.Mesh(linkGeo, metalMat);
    lg.add(baseLink);
    [
      [-0.085, 0.085],
      [0.085, 0.085],
      [-0.085, -0.085],
      [0.085, -0.085],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(prongGeo, metalMat);
      p.position.set(px, 0.09, pz);
      lg.add(p);
    });
    links.add(lg);

    // Calibrated brilliant-cut diamond
    const dg = new THREE.Group();
    dg.position.set(x * 1.09, y * 1.11, 0);
    dg.rotation.z = normalAngle - Math.PI / 2;
    dg.add(new THREE.Mesh(stoneGeo, diamondMat));
    dg.add(new THREE.Mesh(coreGeo, coreMat));
    stones.add(dg);
  }

  // Articulated inner flex-rail core
  const railGeo = new THREE.TorusGeometry(1, 0.032, 16, 72);
  railGeo.scale(rx * 0.9, ry * 0.9, 1);
  const rail = new THREE.Mesh(railGeo, accentMetalMat);
  halo.add(rail);

  root.add(links, stones, clasp, halo);

  return {
    root,
    parts: { links, stones, clasp, halo },
    baseOffsets: {
      links: new THREE.Vector3(0, 0, 0),
      stones: new THREE.Vector3(0, 0, 0),
      clasp: new THREE.Vector3(0, 0, 0),
      halo: new THREE.Vector3(0, 0, 0),
    },
    explodeOffsets: {
      links: new THREE.Vector3(0, -0.32, 0),
      stones: new THREE.Vector3(0, 0.48, 0.12),
      clasp: new THREE.Vector3(0, 0.82, 0.38),
      halo: new THREE.Vector3(0, -0.78, -0.18),
    },
  };
}

export default function Diamond3DCanvas({
  piece,
  mode,
  exploded,
  selectedPartId,
  metalHex,
  skinHex,
  nailHex,
  autoRotate,
}: Diamond3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    exploded,
    selectedPartId,
    autoRotate,
    mode,
    piece,
  });
  stateRef.current = { exploded, selectedPartId, autoRotate, mode, piece };

  const matRefs = useRef<{
    metal?: THREE.MeshStandardMaterial;
    accent?: THREE.MeshStandardMaterial;
    skin?: THREE.MeshStandardMaterial;
    nail?: THREE.MeshPhysicalMaterial;
  }>({});

  // Live color updates without rebuilding WebGL scene
  useEffect(() => {
    if (matRefs.current.metal) {
      matRefs.current.metal.color.set(metalHex);
    }
    if (matRefs.current.accent) {
      matRefs.current.accent.color.set(metalHex).multiplyScalar(0.92);
    }
  }, [metalHex]);

  useEffect(() => {
    if (matRefs.current.skin) {
      matRefs.current.skin.color.set(skinHex);
    }
  }, [skinHex]);

  useEffect(() => {
    if (matRefs.current.nail) {
      matRefs.current.nail.color.set(nailHex);
    }
  }, [nailHex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const isTryOn = mode === "tryon";
    scene.background = new THREE.Color(isTryOn ? "#47586b" : "#101218");
    scene.fog = new THREE.FogExp2(isTryOn ? "#47586b" : "#101218", isTryOn ? 0.06 : 0.045);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    if (isTryOn) {
      camera.position.set(
        piece === "ring" ? 1.55 : 2.6,
        piece === "ring" ? 1.65 : 1.7,
        piece === "ring" ? 2.9 : 3.1
      );
    } else {
      camera.position.set(0.35, 1.45, piece === "ring" ? 6.9 : 6.0);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = isTryOn ? 1.5 : 2.1;
    controls.maxDistance = 9.0;
    controls.target.set(
      0,
      isTryOn ? (piece === "ring" ? 0.05 : 0.0) : 0.28,
      isTryOn ? (piece === "ring" ? 1.35 : -0.78) : 0
    );

    // Lighting rig — crisp sparkle & champagne rim
    const hemi = new THREE.HemisphereLight(isTryOn ? "#d7e6f5" : "#f7ebd2", "#14161e", isTryOn ? 1.15 : 0.65);
    scene.add(hemi);

    const key = new THREE.DirectionalLight("#fff6e3", isTryOn ? 2.2 : 2.8);
    key.position.set(4, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const rim = new THREE.DirectionalLight("#c9d9f0", 1.5);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const sparkle = new THREE.PointLight("#ffefc2", 2.2, 12);
    sparkle.position.set(1.5, 3.2, 2.2);
    scene.add(sparkle);

    // Subtle reflective podium disk in inspect mode
    let podium: THREE.Mesh | null = null;
    if (!isTryOn) {
      const pGeo = new THREE.CylinderGeometry(2.6, 2.75, 0.08, 64);
      const pMat = new THREE.MeshStandardMaterial({
        color: "#15171e",
        roughness: 0.35,
        metalness: 0.6,
      });
      podium = new THREE.Mesh(pGeo, pMat);
      podium.position.y = -1.75;
      podium.receiveShadow = true;
      scene.add(podium);

      const goldRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.58, 0.014, 12, 80),
        new THREE.MeshStandardMaterial({ color: "#d4af37", metalness: 0.9, roughness: 0.2 })
      );
      goldRing.rotation.x = Math.PI / 2;
      goldRing.position.y = -1.71;
      scene.add(goldRing);
    }

    // Shared Materials
    const metalMat = new THREE.MeshStandardMaterial({
      color: metalHex,
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 1.5,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(metalHex).multiplyScalar(0.92),
      metalness: 0.94,
      roughness: 0.22,
      envMapIntensity: 1.4,
    });
    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      metalness: 0.08,
      roughness: 0.02,
      ior: 2.417,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transmission: 0.72,
      thickness: 0.9,
      envMapIntensity: 2.6,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: "#e6f2ff",
      emissive: "#b8d6ff",
      emissiveIntensity: 0.42,
      metalness: 0.95,
      roughness: 0.05,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: skinHex,
      roughness: 0.62,
      metalness: 0.02,
    });
    const nailMat = new THREE.MeshPhysicalMaterial({
      color: nailHex,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    });
    matRefs.current = { metal: metalMat, accent: accentMat, skin: skinMat, nail: nailMat };

    const built =
      piece === "ring"
        ? buildRingParts(metalMat, diamondMat, coreMat, accentMat)
        : buildBraceletParts(metalMat, diamondMat, coreMat, accentMat);

    const showcaseGroup = new THREE.Group();
    if (isTryOn) {
      const { handGroup, ringMount, braceletMount } = buildSculptedHand(skinMat, nailMat);
      showcaseGroup.add(handGroup);
      if (piece === "ring") {
        // Ring band lies in XY plane with diamond at +Y; finger runs along +Z -> zero rotation mounts diamond straight on top!
        built.root.scale.setScalar(0.165);
        built.root.rotation.set(0, 0, 0);
        built.root.position.set(0, 0.0, 0.0);
        ringMount.add(built.root);
      } else {
        // Bracelet lies in XY plane (rx=1.24, ry=0.92); wrist radius ~0.58 x 0.39 -> scale wraps cleanly outside wrist!
        built.root.scale.set(0.54, 0.50, 0.60);
        built.root.rotation.set(0, 0, 0);
        built.root.position.set(0, 0, 0);
        braceletMount.add(built.root);
      }
      showcaseGroup.rotation.y = -0.35;
    } else {
      built.root.position.y = piece === "ring" ? -0.15 : 0.1;
      showcaseGroup.add(built.root);
    }
    scene.add(showcaseGroup);

    const targetVec = new THREE.Vector3();
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      // Smoothly rotate showcase when enabled
      if (s.autoRotate && !s.exploded) {
        showcaseGroup.rotation.y += isTryOn ? 0.0028 : 0.0055;
      }

      // Sparkle light gentle shimmer
      sparkle.position.x = Math.sin(t * 1.1) * 2.4;
      sparkle.position.z = Math.cos(t * 0.9) * 2.4;

      // Smoothly lerp exploded view offsets on standalone inspection mode
      const partEntries = Object.entries(built.parts) as [string, THREE.Group][];
      for (const [id, grp] of partEntries) {
        const expOffset = (built.explodeOffsets as Record<string, THREE.Vector3>)[id];
        const baseOffset = (built.baseOffsets as Record<string, THREE.Vector3>)[id];
        if (!expOffset || !baseOffset) continue;

        if (!isTryOn && s.exploded) {
          targetVec.copy(expOffset);
          targetVec.y += Math.sin(t * 1.6 + id.length) * 0.04;
        } else {
          targetVec.copy(baseOffset);
        }
        grp.position.lerp(targetVec, 0.08);

        // Gentle highlight emphasis for selected part
        const isSelected = !isTryOn && s.selectedPartId === id;
        const scaleGoal = isSelected ? 1.07 : 1.0;
        grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, scaleGoal, 0.1));
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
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
  }, [piece, mode]); // Rebuild geometry only when piece or mode switches; colors & explode stay silky-smooth!

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
      aria-label="ALPLE 3D Pırlanta İnceleme Sahnesi"
    />
  );
}
