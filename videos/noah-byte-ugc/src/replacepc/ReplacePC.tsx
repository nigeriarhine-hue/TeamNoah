import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ArmPose, ARM_REST, Pose } from "../byte/Byte";
import { EXPR, Expr } from "../byte/face";
import { ARMS, POSES } from "../byte/poses";
import { clamp01, cueFrame, ease, easeOut, handheld, kf, kfExpr, kfPose, liveBody, liveExpr, mouthFrom, Timeline, wordFrame } from "../anim";
import { ByteLayer, Cam, Stage } from "../scene/Stage";
import { MONITOR } from "../scene/Office";
import { DialogueCaptions, Headline, Headlines } from "../components/Captions";
import { Highlight, Shot, UIViewport } from "../components/UIViewport";
import { EndCard } from "../components/EndCard";
import { Fonts, SANS } from "../components/Fonts";
import { CardboardBox3D, DollarCoin3D, Headphones3D, LightBulb3D, Mouse3D, PriceTag3D } from "./props";
import timeline from "../data/timeline-replace-pc.json";

export const TL3 = timeline as unknown as Timeline & { beats: Record<string, number> };
const S = Object.fromEntries(TL3.scenes.map((s) => [s.id, s])) as Record<number, { from: number; to: number }>;
const B = TL3.beats;
const W = (l: number, w: string) => wordFrame(l, w, TL3);
const CUE = (n: string) => cueFrame(n, TL3);
const mouth = mouthFrom(TL3);
const LE = (f: number, e: Expr, blinks: number[], look?: [number, number]) => liveExpr(f, e, blinks, { look }, mouth);
const LB = (f: number, p: Pose, amt = 1) => liveBody(f, p, amt, mouth);
const arm = (p: Partial<ArmPose>): ArmPose => ({ ...ARM_REST, ...p });
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number, lift = 0): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * lift, a[2] + (b[2] - a[2]) * t,
];

// episode-specific arm poses (armR = Byte's right = frame left, where the box is)
const A = {
  holdItem: arm({ raise: 1.15, spread: 0.65, twist: -0.2, elbow: 0.95, curl: 0.85 }),
  dropInBox: arm({ raise: 0.55, spread: 1.05, twist: 0.1, elbow: 0.25, curl: 0.3 }),
  reachLap: arm({ raise: 0.75, spread: 0.2, twist: -0.3, elbow: 1.0, curl: 0.6 }),
  whoa: arm({ raise: 1.0, spread: 0.8, twist: -0.3, elbow: 1.5, wristX: 1.0 + 1.5 - Math.PI / 2 - 0.2, curl: 0.05, thumb: 0.45 }),
  carry: arm({ raise: 0.85, spread: 0.3, twist: -0.1, elbow: 0.75, curl: 0.4 }),
  setDown: arm({ raise: 0.35, spread: 0.35, elbow: 0.4, curl: 0.3 }),
  dismiss: arm({ raise: 0.9, spread: 0.9, twist: 0.4, elbow: 0.6, wristZ: 0.4, curl: 0.15 }),
};

const selfieCam = (f: number, b: { x: number; y: number; z: number; lx: number; ly: number; fov: number }, shake = 1): Cam => {
  const h = handheld(f, shake);
  return { pos: [b.x + h.x, b.y + h.y, b.z], look: [b.lx + h.x * 0.6, b.ly + h.y * 0.6, 0], fov: b.fov, roll: h.roll };
};

// ------------------------------------------------------------------ SCENE 1: packing the PC accessories
const BOX_AT: [number, number, number] = [-1.2, -1.05, 1.05];
const IN_BOX_1: [number, number, number] = [BOX_AT[0] - 0.15, BOX_AT[1] + 0.42, BOX_AT[2] + 0.05];
const IN_BOX_2: [number, number, number] = [BOX_AT[0] + 0.25, BOX_AT[1] + 0.38, BOX_AT[2]];
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const push = kf(f, [[0, 0], [B.shake, 0.15], [B.shake + 22, 1]], easeOut);
  const cam = selfieCam(f, { x: 0.05, y: 1.75 - push * 0.15, z: 7.4 - push * 1.9, lx: -0.15 + push * 0.35, ly: 0.95 + push * 0.75, fov: 54 - push * 4 }, 0.8 + push * 0.4);
  const whip = clamp01((f - (S[2].from - 5)) / 5);
  cam.look = [cam.look[0] + ease(whip) * 2.5, cam.look[1], cam.look[2]];
  const pose = kfPose(f, [
    [0, { ...POSES.rest, x: 0.35, yaw: -0.25, headYaw: -0.3, headPitch: 0.2, armR: A.holdItem, armL: ARMS.rest }],
    [B.item1 + 18, { ...POSES.rest, x: 0.35, yaw: -0.35, headYaw: -0.3, headPitch: 0.3, lean: 0.12, armR: A.dropInBox }],
    [B.item2 - 4, { ...POSES.rest, x: 0.35, yaw: -0.1, headYaw: 0.0, headPitch: 0.05, armR: A.reachLap }],
    [B.item2 + 18, { ...POSES.rest, x: 0.35, yaw: -0.35, headYaw: -0.25, headPitch: 0.3, lean: 0.12, armR: A.dropInBox }],
    [B.shake - 4, { ...POSES.rest, x: 0.35, yaw: 0.25, headYaw: 0.6, headPitch: 0.05, armR: ARMS.rest }],
    [B.shake + 22, { ...POSES.rest, x: 0.35, yaw: 0.05, headYaw: 0.0, headPitch: 0.06, headRoll: 0.1, armR: ARMS.rest, armL: A.dismiss }],
  ]);
  // disappointed head-shake at the PC
  const shake = f > B.shake - 2 && f < B.shake + 16 ? Math.sin((f - B.shake + 2) / 18 * Math.PI * 3) * 0.22 * Math.sin((f - B.shake + 2) / 18 * Math.PI) : 0;
  pose.headYaw += shake;
  const e = kfExpr(f, [
    [0, { ...EXPR.frustrated, mouthSmile: -0.3 }],
    [B.item2, { ...EXPR.sincere, mouthSmile: -0.35, browL: 0.55, browR: 0.55, lidTopL: 0.3, lidTopR: 0.3 }],
    [B.shake, { ...EXPR.frustrated, pupilX: 0.6 }],
    [B.shake + 20, { ...EXPR.sincere, mouthSmile: -0.5, browL: 0.65, browR: 0.65, lidTopL: 0.35, lidTopR: 0.35, lidTilt: 0.3 }],
  ]);
  // accessories travel from Byte's hand into the box
  const t1 = ease(clamp01((f - B.item1 - 6) / 14));
  const t2 = ease(clamp01((f - B.item2) / 18));
  const hp1 = lerp3([-0.55, 0.95, 1.15], IN_BOX_1, t1, 0.35);
  const ms2 = lerp3([0.05, 0.35, 1.2], IN_BOX_2, t2, 0.55);
  return (
    <Stage cam={cam} pose={LB(f, pose)} expr={LE(f, e, [30, 75, 100])} bgBlur={4 + whip * 12} fgBlur={whip * 8}
      screenMode="busy" screenP={0.6}
      fgExtras={<>
        <CardboardBox3D position={BOX_AT} rotation={[0, 0.35, 0]} />
        <Headphones3D position={hp1} rotation={[0.3 + t1 * 0.9, 0.4, 0.2 - t1 * 0.4]} scale={0.95} />
        <Mouse3D position={ms2} rotation={[0.2 + t2 * 1.2, 0.5, t2 * 0.6]} scale={1.1} />
      </>} />
  );
};

// ------------------------------------------------------------------ SCENE 2: price shock
const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[2].from;
  const whipIn = 1 - easeOut(clamp01((f - t0) / 7));
  const lean = kf(f, [[t0, 0], [B.priceTag - 2, 1], [W(2, "cheap") + 6, 0.6], [B.backAway, 0]]);
  const back = easeOut(clamp01((f - B.backAway + 6) / 14));
  const h = handheld(f, 1.1);
  const cam: Cam = {
    pos: [0.35 + h.x - back * 0.15, 2.25 + h.y, 6.0 - lean * 0.5 + back * 0.35],
    look: [0.8 - whipIn * 3 + h.x * 0.5, 0.95 + h.y * 0.5, -2.2], fov: 54, roll: h.roll,
  };
  const pose = kfPose(f, [
    [t0, { ...POSES.rest, x: -0.15, y: -1.0, z: 0.45, yaw: 0.5, headYaw: 0.3, headPitch: -0.18, lean: 0.1 }],
    [B.priceTag - 2, { ...POSES.rest, x: -0.15, y: -1.0, z: 0.45, yaw: 0.55, headYaw: 0.32, headPitch: -0.2, lean: 0.2 }],
    [B.priceTag + 6, { ...POSES.rest, x: -0.15, y: -1.0, z: 0.45, yaw: 0.55, headYaw: 0.32, headPitch: -0.22, lean: 0.0 }],
    [W(2, "cheap") - 2, { ...POSES.rest, x: -0.15, y: -1.0, z: 0.45, yaw: 0.2, headYaw: -0.12, headPitch: -0.08, lean: 0.0 }],
    [B.backAway, { ...POSES.rest, x: -0.15, y: -1.0, z: 0.45, yaw: 0.1, headYaw: -0.15, headPitch: -0.05, lean: -0.08, armL: A.whoa, armR: A.whoa }],
    [S[3].from, { ...POSES.rest, x: -0.3, y: -1.0, z: 1.0, yaw: 0.05, headYaw: -0.12, lean: -0.2, armL: A.whoa, armR: A.whoa }],
  ], easeOut);
  const e = kfExpr(f, [
    [t0, { ...EXPR.curious, pupilX: 0.55, pupilY: 0.5 }],
    [B.priceTag, { ...EXPR.curious, pupilX: 0.55, pupilY: 0.5 }],
    [B.priceTag + 4, { ...EXPR.shocked, eyeScale: 1.3, pupilScale: 0.45, pupilX: 0.6, mouthOpen: 0.4 }],
    [W(2, "these") + 2, { ...EXPR.shocked, eyeScale: 1.28, pupilScale: 0.5, pupilX: 0.3, mouthOpen: 0 }],
    [W(2, "cheap") + 4, { ...EXPR.shocked, eyeScale: 1.35, pupilScale: 0.42, browY: 1.0, mouthOpen: 0.5 }],
  ], easeOut);
  // price tag swings in on its string, with a damped wobble
  const pt = f - B.priceTag;
  const swing = pt < 0 ? 0 : Math.sin(pt / 30 * 9) * 0.5 * Math.exp(-pt / 30 * 2.2);
  const drop = easeOut(clamp01(pt / 9));
  const coins = Array.from({ length: 9 }).map((_, i) => {
    const ct = (f - B.priceTag - 3 - i * 2) / 30;
    if (ct < 0) return null;
    const ang = -0.6 + i * 0.75;
    const sp = 1.6 + (i % 3) * 0.35;
    const pos: [number, number, number] = [1.55 + Math.cos(ang) * sp * ct * 1.3, 1.6 + Math.sin(ang) * sp * ct + 2.2 * ct - 2.4 * ct * ct, -1.0 + ct * 0.6];
    return <DollarCoin3D key={i} position={pos} spin={f / 30 * 7 + i} scale={0.9 * Math.min(1, ct * 6)} />;
  });
  return (
    <Stage cam={cam} pose={LB(f, pose)} expr={LE(f, e, [t0 + 4, W(2, "cheap") + 14])} bgBlur={whipIn * 16 + 1.5} fgBlur={1.2}
      screenMode="shop" screenP={clamp01((f - B.priceTag + 2) / 14)}
      fgExtras={<>
        {pt >= -2 && <PriceTag3D position={[1.45, 3.2 - drop * 1.0, -1.1]} swing={swing} scale={1.25} />}
        {coins}
      </>} />
  );
};

// ------------------------------------------------------------------ SCENE 3: the realization
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[3].from;
  const wait = W(3, "wait");
  const maybe = W(3, "maybe");
  const push = kf(f, [[t0, 0], [wait + 4, 0.55], [B.bulb + 10, 1]], easeOut);
  const toPC = clamp01((f - (S[4].from - 8)) / 8);
  const cam = selfieCam(f, { x: 0.0, y: 2.0, z: 6.0 - push * 1.25, lx: -0.25 + ease(toPC) * 3.5, ly: 1.75 + push * 0.12, fov: 58 - push * 4 }, 0.8);
  const pose = kfPose(f, [
    [t0, { ...POSES.rest, x: -0.3, lean: -0.08, headRoll: 0.05, armL: A.whoa, armR: A.whoa }],
    [t0 + 10, { ...POSES.rest, x: -0.3, headRoll: 0.0, headYaw: 0.3, armL: ARMS.rest, armR: ARMS.rest }],
    [wait, { ...POSES.rest, x: -0.3, headYaw: 0.35, headPitch: 0.02 }],
    [wait + 6, { ...POSES.thinking, x: -0.3, headPitch: -0.12, headRoll: 0.16 }],
    [maybe - 2, { ...POSES.thinking, x: -0.3, headPitch: -0.06, headRoll: 0.1 }],
    [maybe + 8, { ...POSES.rest, x: -0.3, headRoll: -0.08, armL: ARMS.gestureOpen }],
    [S[4].from - 10, { ...POSES.rest, x: -0.3, yaw: 0.3, headYaw: 0.5, armL: ARMS.pointBack }],
  ]);
  const e = kfExpr(f, [
    [t0, { ...EXPR.shocked, eyeScale: 1.2, mouthOpen: 0.2 }],
    [t0 + 8, { ...EXPR.neutral, mouthSmile: -0.2, lidTopL: 0.3, lidTopR: 0.3 }],   // blank stare (comedic pause)
    [wait - 2, { ...EXPR.neutral, mouthSmile: -0.2, lidTopL: 0.3, lidTopR: 0.3, pupilX: 0.5 }],
    [wait + 6, { ...EXPR.curious, pupilY: 0.85, pupilX: 0.25, eyeScale: 1.12 }],
    [B.bulb + 6, { ...EXPR.excited, pupilY: 0.6, eyeScale: 1.18 }],
    [maybe, EXPR.curious],
    [W(3, "wrong"), { ...EXPR.smug, mouthSmile: 0.85, blush: 0.4 }],
  ]);
  const bulbOn = easeOut(clamp01((f - B.bulb + 2) / 6)) * (1 - clamp01((f - (S[4].from - 14)) / 10));
  return (
    <Stage cam={cam} pose={LB(f, pose)} expr={LE(f, e, [t0 + 16, wait - 6, maybe + 10])} bgBlur={6 + toPC * 12} fgBlur={toPC * 9}
      screenMode="shop" screenP={1}
      fgExtras={bulbOn > 0.01 ? <LightBulb3D position={[-0.12, 3.62, 0.6]} on={bulbOn} t={f / 30} scale={0.9} /> : null} />
  );
};

// ------------------------------------------------------------------ SCENES 4 + 5: genuine Noah UI (light re-theme)
const H = { "IMG_0585.png": 989, "IMG_0588.png": 977, "IMG_0593.png": 985, "IMG_0594.png": 985 } as const;
const shot = (img: keyof typeof H, from: number, to: number, f0: Shot["f0"], f1: Shot["f1"]): Shot => ({ img, from, to, f0, f1, h: H[img] });
const UI_FROM = S[4].from + 16;
const checkedF = W(4, "checked");
const explainedF = W(4, "explained");
const showedF = W(4, "showed");
const approveF = CUE("approve-click");
const SHOTS: Shot[] = [
  shot("IMG_0585.png", UI_FROM, explainedF - 4, { cx: 690, cy: 300, w: 760 }, { cx: 690, cy: 270, w: 620 }),
  shot("IMG_0588.png", explainedF - 4, W(4, "found") + 4, { cx: 748, cy: 210, w: 760 }, { cx: 748, cy: 215, w: 720 }),
  shot("IMG_0588.png", W(4, "found") + 4, showedF, { cx: 748, cy: 215, w: 720 }, { cx: 752, cy: 380, w: 730 }),
  shot("IMG_0588.png", showedF, S[5].from, { cx: 752, cy: 380, w: 730 }, { cx: 690, cy: 640, w: 620 }),
  shot("IMG_0593.png", S[5].from, approveF + 10, { cx: 600, cy: 520, w: 820 }, { cx: 588, cy: 510, w: 560 }),
  shot("IMG_0594.png", approveF + 10, S[6].from + 6, { cx: 560, cy: 740, w: 680 }, { cx: 560, cy: 770, w: 620 }),
];
const HL: Highlight[] = [
  // what Noah actually ran
  ...[0, 1, 2, 3].map((i) => ({ img: "IMG_0585.png", from: checkedF - 2 + i * 5, to: explainedF - 4, x: 415, y: 181 + i * 37.5, w: 250, h: 34, color: "#8B5CF6" })),
  // its explanation (the real "situation")
  { img: "IMG_0588.png", from: explainedF + 4, to: W(4, "found") + 4, x: 398, y: 150, w: 640, h: 40, style: "marker" as const, color: "#F59E0B" },
  { img: "IMG_0588.png", from: explainedF + 10, to: W(4, "found") + 4, x: 398, y: 190, w: 700, h: 40, style: "marker" as const, color: "#F59E0B" },
  // the categories it checked
  ...[0, 1, 2, 3].map((i) => ({ img: "IMG_0588.png", from: W(4, "found") + 8 + i * 3, to: showedF, x: 404 + i * 174, y: 330, w: 162, h: 98, color: "#8B5CF6" })),
  // what it recommended
  ...[0, 1, 2, 3].map((i) => ({ img: "IMG_0588.png", from: showedF + 6 + i * 5, to: S[5].from, x: 396, y: 497 + i * 64.5, w: 520, h: 52, color: "#8B5CF6" })),
  // the real approval step
  { img: "IMG_0593.png", from: S[5].from + 8, to: approveF + 10, x: 537, y: 563, w: 120, h: 50, color: "#F59E0B" },
  { img: "IMG_0594.png", from: approveF + 12, to: S[6].from + 6, x: 386, y: 712, w: 280, h: 46, color: "#10B981" },
];

// semantic icons for the four categories Noah's real summary shows
const Icon: React.FC<{ kind: "startup" | "disk" | "files" | "apps" }> = ({ kind }) => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {kind === "startup" && <><path d="M12 3v9" /><path d="M6.3 7.3a8 8 0 1 0 11.4 0" /></>}
    {kind === "disk" && <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M7 15h4" /><circle cx="17" cy="15" r="1.2" fill="currentColor" /></>}
    {kind === "files" && <><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>}
    {kind === "apps" && <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>}
  </svg>
);
const CHIPS: { kind: "startup" | "disk" | "files" | "apps"; label: string }[] = [
  { kind: "startup", label: "Startup" }, { kind: "disk", label: "Drive" }, { kind: "files", label: "Old installers" }, { kind: "apps", label: "Background" },
];
const CategoryChips: React.FC<{ f: number }> = ({ f }) => {
  const from = W(4, "found") + 6, to = S[5].from - 2;
  if (f < from - 2 || f > to + 6) return null;
  const out = 1 - clamp01((f - to) / 6);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1116, display: "flex", justifyContent: "center", gap: 14, opacity: out }}>
      {CHIPS.map((c, i) => {
        const a = easeOut(clamp01((f - from - i * 3) / 8));
        return (
          <div key={c.label} style={{ opacity: a, transform: `translateY(${(1 - a) * 20}px)`, display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 999, background: "#ffffff", color: "#5b3fd6", boxShadow: "0 6px 20px rgba(60,40,140,0.18), inset 0 0 0 2px rgba(139,92,246,0.35)", fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>
            <Icon kind={c.kind} />
            {c.label}
          </div>
        );
      })}
    </div>
  );
};

const Scene4Monitor: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[4].from;
  const k = ease(clamp01((f - t0) / 18));
  const whipIn = 1 - easeOut(clamp01((f - t0) / 6));
  const cam: Cam = { pos: [1.6 - k * 0.1, 1.1 - k * 0.1, 3.2 - k * 1.6], look: [MONITOR.x - whipIn * 3, MONITOR.y + 0.05, MONITOR.z], fov: 52 - k * 10 };
  return <Stage cam={cam} pose={null} expr={EXPR.neutral} bgBlur={whipIn * 18} screenMode="noah" screenP={1} screenImg="ui-light/IMG_0585.png" />;
};

const UIScene: React.FC<{ f: number }> = ({ f }) => {
  const appear = easeOut(clamp01((f - UI_FROM + 8) / 12));
  const out = 1 - clamp01((f - S[6].from) / 6);
  const pipPose = kfPose(f, [
    [UI_FROM, { ...POSES.rest, armL: ARMS.pointUpish }],
    [checkedF, { ...POSES.rest, headRoll: 0.08, armL: ARMS.pointUpish }],
    [explainedF, { ...POSES.thinking }],
    [showedF, { ...POSES.rest, headRoll: -0.1, armL: ARMS.pointUpish, lean: 0.06 }],
    [S[5].from, { ...POSES.rest, headRoll: 0.06, lean: 0.08 }],
    [approveF - 2, { ...POSES.rest, headRoll: 0.06, lean: 0.08 }],
    [approveF + 8, { ...POSES.rest, armL: ARMS.thumbsHigh, headRoll: -0.06 }],
  ]);
  const pipExpr = kfExpr(f, [
    [UI_FROM, EXPR.curious], [checkedF, EXPR.excited], [explainedF, { ...EXPR.curious, pupilY: 0.5 }], [showedF, EXPR.happy],
    [S[5].from, { ...EXPR.curious, pupilY: 0.55 }], [approveF + 4, EXPR.happy],
  ]);
  return (
    <AbsoluteFill style={{ opacity: appear * out, transform: `scale(${1.15 - 0.15 * appear})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 40%, #fbf8f2 0%, #efe9df 50%, #e3dbf3 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(99,102,241,0.14) 2px, transparent 2px)", backgroundSize: "36px 36px", opacity: 0.6 }} />
      <div style={{ position: "absolute", left: 40, top: 350 }}>
        <UIViewport dir="ui-light" vw={1000} vh={750} shots={SHOTS} highlights={HL}
          cursor={{ img: "IMG_0593.png", keys: [{ f: S[5].from + 6, x: 487, y: 500 }, { f: approveF - 6, x: 603, y: 585 }, { f: approveF, x: 603, y: 585, click: true }] }} />
      </div>
      <CategoryChips f={f} />
      <div style={{ position: "absolute", left: 140, right: 140, top: 1360, height: 540, borderRadius: 400, background: "radial-gradient(50% 50% at 50% 55%, rgba(139,92,246,0.35), rgba(139,92,246,0) 70%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1235 }}>
        <ByteLayer width={1080} height={690} cam={{ pos: [0, 1.75, 6.4], look: [0, 1.45, 0], fov: 33 }} pose={LB(f, pipPose)} expr={LE(f, pipExpr, [UI_FROM + 18, explainedF + 10, S[5].from + 12], [0, 0.35])} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SCENE 6: box down, CTA
const END_FROM = W(6, "check") - 8;
const Scene6: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[6].from;
  const check = W(6, "check");
  const pushIn = kf(f, [[check - 6, 0], [check + 8, 1]], easeOut);
  const end = ease(clamp01((f - END_FROM) / 18));
  const whipIn = 1 - easeOut(clamp01((f - t0) / 6));
  const cam = selfieCam(f, { x: -0.05, y: 2.05 - end * 0.1, z: 6.0 - pushIn * 0.6 + end * 0.9, lx: -0.25 + whipIn * 4, ly: 1.45 - end * 1.1 + pushIn * 0.1, fov: 60 - pushIn * 6 }, 1 - end * 0.6);
  const down = ease(clamp01((f - t0 - 6) / 16));
  const pose = kfPose(f, [
    [t0, { ...POSES.rest, x: -0.2, lean: 0.06, armL: A.carry, armR: A.carry, headRoll: -0.05 }],
    [t0 + 8, { ...POSES.rest, x: -0.2, lean: 0.14, headPitch: 0.15, armL: A.setDown, armR: A.setDown }],
    [t0 + 24, { ...POSES.rest, x: -0.2, lean: 0.0, headRoll: 0.08, armL: A.dismiss, armR: ARMS.rest }],
    [W(6, "money"), { ...POSES.rest, x: -0.2, headRoll: -0.08, armL: ARMS.gestureOpen }],
    [check - 3, { ...POSES.rest, x: -0.2, armL: ARMS.thumbsHigh, headRoll: 0.1 }],
    [END_FROM, { ...POSES.rest, x: -0.1, armL: ARMS.thumbsHigh, headRoll: 0.12, lean: 0.04 }],
    [TL3.durationInFrames, { ...POSES.rest, x: -0.1, armL: ARMS.thumbsHigh, headRoll: 0.06 }],
  ], easeOut);
  const e = kfExpr(f, [[t0, EXPR.happy], [t0 + 10, { ...EXPR.happy, pupilY: -0.5 }], [t0 + 26, EXPR.sincere], [W(6, "money"), { ...EXPR.smug, mouthSmile: 0.6 }], [check - 4, EXPR.happy]]);
  return (
    <>
      <Stage cam={cam} pose={LB(f, pose, 1 - end * 0.5)} expr={LE(f, e, [t0 + 30, check + 22, END_FROM + 40])} bgBlur={6 + end * 6 + whipIn * 16} fgBlur={whipIn * 14}
        screenMode="noah" screenP={1} screenImg="ui-light/IMG_0594.png"
        fgExtras={down < 1 ? <CardboardBox3D position={[-0.2, 0.05 - down * 2.6, 1.2]} rotation={[0.1, 0.15, 0]} scale={0.85} flap={0.25} /> : null} />
      <EndCard from={END_FROM} />
    </>
  );
};

// ------------------------------------------------------------------ text
const HEADLINES: Headline[] = [
  { from: 4, to: S[2].from - 3, text: "ABOUT TO REPLACE MY PC?!", hi: ["REPLACE"], y: 175, rot: -2, size: 64 },
  { from: B.priceTag - 2, to: S[3].from - 2, text: "A NEW PC?!", hi: ["NEW"], y: 180, rot: -3, size: 90 },
  { from: W(3, "maybe") + 2, to: S[4].from - 4, text: "DIAGNOSE FIRST.", hi: ["DIAGNOSE"], y: 170, size: 74, rot: -2 },
  { from: W(3, "figure"), to: S[4].from - 4, text: "DON'T GUESS.", hi: ["GUESS."], y: 320, size: 74, rot: 2 },
  { from: W(4, "that's") + 6, to: showedF - 2, text: "CHECK WHAT'S ACTUALLY HAPPENING.", hi: ["ACTUALLY"], y: 150, size: 54, rot: -1 },
  { from: showedF, to: S[5].from - 2, text: "SEE WHAT NOAH RECOMMENDS.", hi: ["NOAH"], y: 150, size: 56, rot: 1 },
  { from: S[5].from + 2, to: S[6].from - 2, text: "YOU STAY IN CONTROL.", hi: ["CONTROL."], y: 155, size: 66, rot: -1 },
];
const KEYWORDS = ["goodbye", "not", "cheap", "wait", "need", "new", "wrong", "first", "noah", "checked", "explained", "recommended", "approve", "money", "replacing", "check"];

export const ReplacePC: React.FC = () => {
  const f = useCurrentFrame();
  const inUI = f >= UI_FROM - 8 && f < S[6].from + 6;
  const capY = inUI ? 1186 : f >= END_FROM ? 150 : 1330;
  const flash = interpolate(f, [S[6].from - 1, S[6].from + 1, S[6].from + 4], [0, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0d0f1c" }}>
      <Fonts />
      {f < S[2].from && <Scene1 f={f} />}
      {f >= S[2].from && f < S[3].from && <Scene2 f={f} />}
      {f >= S[3].from && f < S[4].from && <Scene3 f={f} />}
      {f >= S[4].from && f < UI_FROM + 6 && <Scene4Monitor f={f} />}
      {inUI && <UIScene f={f} />}
      {f >= S[6].from && <Scene6 f={f} />}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <Headlines items={HEADLINES} />
      <DialogueCaptions y={capY} tl={TL3} keywords={KEYWORDS} size={f >= END_FROM ? 60 : inUI ? 64 : 74} />
      <Audio src={staticFile("audio/replace-pc/mix.wav")} />
    </AbsoluteFill>
  );
};
