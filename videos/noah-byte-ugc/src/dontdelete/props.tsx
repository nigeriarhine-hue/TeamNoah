import React, { useMemo } from "react";
import * as THREE from "three";

// Generic, unbranded 3D props for "DON'T DELETE THAT!"

const labelTexture = (text: string, bg: string, fg: string, w = 512, h = 160) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  x.fillStyle = bg;
  (x as any).roundRect(0, 0, w, h, 26);
  x.fill();
  x.fillStyle = fg;
  x.textAlign = "center";
  x.textBaseline = "middle";
  let size = 74;
  x.font = `800 ${size}px Inter, sans-serif`;
  while (x.measureText(text).width > w - 40 && size > 20) {
    size -= 2;
    x.font = `800 ${size}px Inter, sans-serif`;
  }
  x.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export const roundedBoxShape = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
};

export const slab = (w: number, h: number, d: number, r: number) => {
  const g = new THREE.ExtrudeGeometry(roundedBoxShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -d / 2);
  return g;
};

export const Folder3D: React.FC<{ label?: string; color?: string; important?: boolean; scale?: number; rotation?: [number, number, number]; position?: [number, number, number] }> = ({
  label, color = "#f7b733", important = false, scale = 1, rotation = [0, 0, 0], position = [0, 0, 0],
}) => {
  const m = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({ color: important ? "#ff5a5f" : color, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.2 });
    const back = new THREE.MeshPhysicalMaterial({ color: important ? "#d63b42" : "#d9921a", roughness: 0.45, clearcoat: 0.6 });
    const paper = new THREE.MeshPhysicalMaterial({ color: "#fbfaf5", roughness: 0.7 });
    const lbl = label
      ? new THREE.MeshBasicMaterial({ map: labelTexture(label, important ? "#ffffff" : "#fff7e3", important ? "#c81e2a" : "#5b3a06"), toneMapped: false, transparent: true })
      : null;
    return { body, back, paper, lbl, front: slab(0.92, 0.62, 0.035, 0.06), rear: slab(0.92, 0.66, 0.03, 0.06), tab: slab(0.36, 0.14, 0.03, 0.04), sheet: slab(0.82, 0.6, 0.01, 0.03) };
  }, [label, color, important]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={m.rear} material={m.back} position={[0, 0.02, -0.05]} castShadow />
      <mesh geometry={m.tab} material={m.back} position={[-0.25, 0.38, -0.05]} />
      <mesh geometry={m.sheet} material={m.paper} position={[0.02, 0.08, -0.025]} rotation={[0, 0, 0.04]} />
      <mesh geometry={m.front} material={m.body} position={[0, -0.03, 0]} castShadow />
      {m.lbl && (
        <mesh material={m.lbl} position={[0, -0.05, 0.035]}>
          <planeGeometry args={[0.78, 0.245]} />
        </mesh>
      )}
    </group>
  );
};

export type FileKind = "doc" | "img" | "vid" | "zip" | "music";
const FILE_COL: Record<FileKind, string> = { doc: "#4f86f7", img: "#22c55e", vid: "#a855f7", zip: "#f59e0b", music: "#ec4899" };

const glyphTexture = (kind: FileKind) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const x = c.getContext("2d")!;
  x.fillStyle = "#ffffff";
  (x as any).roundRect(0, 0, 256, 320, 28);
  x.fill();
  x.fillStyle = FILE_COL[kind];
  (x as any).roundRect(0, 230, 256, 90, [0, 0, 28, 28]);
  x.fill();
  x.fillStyle = "#fff";
  x.font = "800 54px Inter, sans-serif";
  x.textAlign = "center";
  x.fillText(kind.toUpperCase(), 128, 296);
  x.fillStyle = FILE_COL[kind];
  x.strokeStyle = FILE_COL[kind];
  x.lineWidth = 14;
  x.lineCap = "round";
  if (kind === "doc") for (let i = 0; i < 4; i++) x.fillRect(50, 50 + i * 38, 156 - (i % 2) * 40, 16);
  if (kind === "img") {
    x.beginPath(); x.arc(90, 80, 24, 0, 7); x.fill();
    x.beginPath(); x.moveTo(30, 200); x.lineTo(110, 110); x.lineTo(160, 170); x.lineTo(190, 140); x.lineTo(230, 200); x.fill();
  }
  if (kind === "vid") { x.beginPath(); x.moveTo(95, 70); x.lineTo(180, 125); x.lineTo(95, 180); x.fill(); }
  if (kind === "zip") for (let i = 0; i < 6; i++) x.fillRect(116 + (i % 2) * 14, 30 + i * 28, 14, 18);
  if (kind === "music") {
    x.beginPath(); x.arc(90, 170, 26, 0, 7); x.arc(176, 150, 26, 0, 7); x.fill();
    x.beginPath(); x.moveTo(114, 170); x.lineTo(114, 60); x.lineTo(200, 45); x.lineTo(200, 150); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const FileCard3D: React.FC<{ kind: FileKind; position: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ kind, position, rotation = [0, 0, 0], scale = 1 }) => {
  const m = useMemo(() => ({
    mat: new THREE.MeshBasicMaterial({ map: glyphTexture(kind), toneMapped: false }),
    back: new THREE.MeshPhysicalMaterial({ color: "#eef0f8", roughness: 0.5, clearcoat: 0.6 }),
    geo: slab(0.5, 0.62, 0.02, 0.05),
  }), [kind]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={m.geo} material={m.back} />
      <mesh material={m.mat} position={[0, 0, 0.028]}>
        <planeGeometry args={[0.47, 0.59]} />
      </mesh>
    </group>
  );
};

export const TrashBin3D: React.FC<{ position: [number, number, number]; scale?: number; wobble?: number }> = ({ position, scale = 1, wobble = 0 }) => {
  const m = useMemo(() => ({
    shell: new THREE.MeshPhysicalMaterial({ color: "#8fa3bf", roughness: 0.32, metalness: 0.55, clearcoat: 0.8, side: THREE.DoubleSide }),
    inner: new THREE.MeshStandardMaterial({ color: "#2b3142", roughness: 0.8 }),
    rim: new THREE.MeshPhysicalMaterial({ color: "#c9d3e3", roughness: 0.25, metalness: 0.7, clearcoat: 1 }),
    rib: new THREE.MeshPhysicalMaterial({ color: "#7a8dab", roughness: 0.35, metalness: 0.5 }),
  }), []);
  return (
    <group position={position} scale={scale} rotation={[0, 0, wobble]}>
      <mesh material={m.shell} castShadow>
        <cylinderGeometry args={[0.5, 0.38, 1.0, 48, 1, true]} />
      </mesh>
      <mesh material={m.inner} position={[0, -0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 40]} />
      </mesh>
      <mesh material={m.rim} position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.035, 16, 64]} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} material={m.rib} position={[Math.sin(a) * 0.445, 0, Math.cos(a) * 0.445]} rotation={[0.12 * Math.cos(a), a, -0.12 * Math.sin(a) * 0]}>
            <boxGeometry args={[0.04, 0.9, 0.02]} />
          </mesh>
        );
      })}
    </group>
  );
};
