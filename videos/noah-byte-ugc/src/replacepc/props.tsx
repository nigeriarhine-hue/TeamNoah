import React, { useMemo } from "react";
import * as THREE from "three";
import { slab } from "../dontdelete/props";

// Generic, unbranded 3D props for "I WAS ABOUT TO REPLACE MY PC!"

const phys = (color: string, rough = 0.5, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, ...extra });

const textTex = (text: string, bg: string, fg: string, w = 512, h = 256, weight = 900) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  if (bg !== "transparent") {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
  }
  x.fillStyle = fg;
  x.textAlign = "center";
  x.textBaseline = "middle";
  let size = h * 0.7;
  x.font = `${weight} ${size}px Inter, sans-serif`;
  while (x.measureText(text).width > w * 0.86 && size > 10) {
    size -= 2;
    x.font = `${weight} ${size}px Inter, sans-serif`;
  }
  x.fillText(text, w / 2, h / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// Open cardboard box. `flap` 0 = flaps open/out, 1 = folded down.
export const CardboardBox3D: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number; contents?: boolean; flap?: number }> = ({
  position, rotation = [0, 0, 0], scale = 1, contents = true, flap = 0,
}) => {
  const m = useMemo(() => {
    const card = phys("#c9925a", 0.85, { sheen: 0.3, sheenColor: new THREE.Color("#f1c48c") });
    const cardIn = phys("#a8743f", 0.9, { side: THREE.DoubleSide });
    const tape = phys("#e8c38d", 0.35, { clearcoat: 0.6, transparent: true, opacity: 0.85 });
    const label = new THREE.MeshBasicMaterial({ map: textTex("FRAGILE", "#e9dcc5", "#b42318", 512, 160), toneMapped: false });
    return { card, cardIn, tape, label };
  }, []);
  const W = 1.2, D = 0.85, H = 0.8, T = 0.03;
  const open = 1.9 * (1 - flap); // flap angle
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* walls */}
      <mesh material={m.card} position={[0, 0, D / 2]} castShadow><boxGeometry args={[W, H, T]} /></mesh>
      <mesh material={m.card} position={[0, 0, -D / 2]}><boxGeometry args={[W, H, T]} /></mesh>
      <mesh material={m.card} position={[W / 2, 0, 0]}><boxGeometry args={[T, H, D]} /></mesh>
      <mesh material={m.card} position={[-W / 2, 0, 0]}><boxGeometry args={[T, H, D]} /></mesh>
      <mesh material={m.cardIn} position={[0, -H / 2 + 0.02, 0]}><boxGeometry args={[W, T, D]} /></mesh>
      {/* inner shading so it reads as a hollow box */}
      <mesh material={m.cardIn} position={[0, 0, D / 2 - T]}><planeGeometry args={[W - 0.02, H - 0.02]} /></mesh>
      {/* tape + label */}
      <mesh material={m.tape} position={[0, 0.05, D / 2 + 0.017]}><planeGeometry args={[W * 0.98, 0.12]} /></mesh>
      <mesh material={m.label} position={[0.2, -0.2, D / 2 + 0.018]}><planeGeometry args={[0.5, 0.16]} /></mesh>
      {/* flaps hinge on the top edges */}
      <group position={[0, H / 2, D / 2]} rotation={[open, 0, 0]}><mesh material={m.card} position={[0, 0, -0.2]}><boxGeometry args={[W, T, 0.4]} /></mesh></group>
      <group position={[0, H / 2, -D / 2]} rotation={[-open, 0, 0]}><mesh material={m.card} position={[0, 0, 0.2]}><boxGeometry args={[W, T, 0.4]} /></mesh></group>
      <group position={[W / 2, H / 2, 0]} rotation={[0, 0, -open * 0.9]}><mesh material={m.card} position={[-0.26, 0, 0]}><boxGeometry args={[0.52, T, D]} /></mesh></group>
      <group position={[-W / 2, H / 2, 0]} rotation={[0, 0, open * 0.9]}><mesh material={m.card} position={[0.26, 0, 0]}><boxGeometry args={[0.52, T, D]} /></mesh></group>
      {contents && (
        <>
          <Keyboard3D position={[0.05, 0.22, -0.12]} rotation={[0.55, 0.2, 0.15]} scale={0.55} />
          <Cable position={[-0.3, 0.3, 0.1]} />
        </>
      )}
    </group>
  );
};

const Cable: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 40 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.6) * 0.12, i * 0.004, Math.sin(i * 0.6) * 0.12));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.015, 8);
  }, []);
  const mat = useMemo(() => phys("#2a2d3a", 0.4), []);
  return <mesh geometry={geo} material={mat} position={position} />;
};

export const Keyboard3D: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ position, rotation = [0, 0, 0], scale = 1 }) => {
  const m = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const x = c.getContext("2d")!;
    x.fillStyle = "#e9ebf2";
    x.fillRect(0, 0, 512, 160);
    x.fillStyle = "#ffffff";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) {
      x.fillRect(12 + k * 35, 12 + r * 36, 30, 30);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { base: phys("#d9dce6", 0.4, { clearcoat: 0.5 }), keys: new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }) };
  }, []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh material={m.base} castShadow><boxGeometry args={[1.5, 0.08, 0.5]} /></mesh>
      <mesh material={m.keys} position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.45, 0.45]} /></mesh>
    </group>
  );
};

export const Headphones3D: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ position, rotation = [0, 0, 0], scale = 1 }) => {
  const m = useMemo(() => ({ band: phys("#2b2f45", 0.35, { clearcoat: 0.8 }), cup: phys("#ff7a59", 0.4, { clearcoat: 0.9 }), pad: phys("#3a3f5a", 0.8) }), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh material={m.band}><torusGeometry args={[0.32, 0.04, 16, 48, Math.PI]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.32, -0.04, 0]}>
          <mesh material={m.cup} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.09, 32]} /></mesh>
          <mesh material={m.pad} position={[-s * 0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.11, 0.11, 0.04, 32]} /></mesh>
        </group>
      ))}
    </group>
  );
};

export const Mouse3D: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ position, rotation = [0, 0, 0], scale = 1 }) => {
  const m = useMemo(() => ({ shell: phys("#f3f4f8", 0.3, { clearcoat: 1 }), wheel: phys("#6366f1", 0.4), cable: phys("#2a2d3a", 0.4) }), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh material={m.shell} scale={[0.16, 0.09, 0.24]} castShadow><sphereGeometry args={[1, 32, 24]} /></mesh>
      <mesh material={m.wheel} position={[0, 0.085, 0.09]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.025, 16]} /></mesh>
    </group>
  );
};

// Swinging price tag with a clearly illustrative "$$$$" (no real product, retailer or price).
export const PriceTag3D: React.FC<{ position: [number, number, number]; swing: number; scale?: number }> = ({ position, swing, scale = 1 }) => {
  const m = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.55, -0.32);
    shape.lineTo(0.38, -0.32);
    shape.lineTo(0.62, 0);
    shape.lineTo(0.38, 0.32);
    shape.lineTo(-0.55, 0.32);
    shape.lineTo(-0.55, -0.32);
    const hole = new THREE.Path();
    hole.absarc(0.42, 0, 0.06, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3 });
    geo.translate(0, 0, -0.02);
    return {
      geo,
      tag: phys("#ef4444", 0.35, { clearcoat: 1 }),
      txt: new THREE.MeshBasicMaterial({ map: textTex("$$$$", "transparent", "#ffffff", 512, 256), transparent: true, toneMapped: false }),
      str: phys("#f5f1e6", 0.8),
    };
  }, []);
  return (
    <group position={position} scale={scale} rotation={[0, -0.2, swing]}>
      <mesh material={m.str} position={[0, 0.45, 0]}><cylinderGeometry args={[0.012, 0.012, 0.9, 8]} /></mesh>
      <group position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh geometry={m.geo} material={m.tag} castShadow />
        <mesh material={m.txt} position={[-0.08, 0, 0.04]} rotation={[0, 0, Math.PI / 2]}><planeGeometry args={[0.6, 0.3]} /></mesh>
      </group>
    </group>
  );
};

export const DollarCoin3D: React.FC<{ position: [number, number, number]; spin: number; scale?: number }> = ({ position, spin, scale = 1 }) => {
  const m = useMemo(() => ({
    rim: phys("#f5b301", 0.25, { metalness: 0.8, clearcoat: 1 }),
    face: new THREE.MeshBasicMaterial({ map: textTex("$", "#ffc93c", "#9a5b00", 256, 256), toneMapped: false }),
  }), []);
  return (
    <group position={position} rotation={[0, spin, 0]} scale={scale}>
      <mesh material={m.rim} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.04, 40]} /></mesh>
      {[1, -1].map((s) => (
        <mesh key={s} material={m.face} position={[0, 0, s * 0.021]} rotation={[0, s < 0 ? Math.PI : 0, 0]}><circleGeometry args={[0.18, 40]} /></mesh>
      ))}
    </group>
  );
};

// Idea lightbulb with glow + rays; `on` 0..1
export const LightBulb3D: React.FC<{ position: [number, number, number]; on: number; scale?: number; t: number }> = ({ position, on, scale = 1, t }) => {
  const m = useMemo(() => ({
    glass: new THREE.MeshPhysicalMaterial({ color: "#fff6cc", emissive: "#ffd34d", emissiveIntensity: 0, roughness: 0.1, transmission: 0.2, clearcoat: 1, toneMapped: false }),
    base: phys("#b8bcc9", 0.3, { metalness: 0.8 }),
    ray: new THREE.MeshBasicMaterial({ color: "#ffd34d", toneMapped: false, transparent: true }),
  }), []);
  m.glass.emissiveIntensity = 0.3 + on * 2.2;
  m.ray.opacity = on;
  const s = scale * (0.4 + 0.6 * Math.min(1, on * 1.3)) * (1 + Math.sin(t * 6) * 0.03 * on);
  return (
    <group position={position} scale={s}>
      <mesh material={m.glass}><sphereGeometry args={[0.28, 32, 24]} /></mesh>
      <mesh material={m.glass} position={[0, -0.25, 0]}><cylinderGeometry args={[0.12, 0.16, 0.16, 24]} /></mesh>
      <mesh material={m.base} position={[0, -0.39, 0]}><cylinderGeometry args={[0.12, 0.12, 0.16, 24]} /></mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + t * 0.6;
        const r = 0.48 + Math.sin(t * 8 + i) * 0.03;
        return (
          <mesh key={i} material={m.ray} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.18 * on, 0.045, 0.01]} />
          </mesh>
        );
      })}
    </group>
  );
};
