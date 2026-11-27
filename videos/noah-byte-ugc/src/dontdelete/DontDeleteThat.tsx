import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
import { FileCard3D, FileKind, Folder3D, TrashBin3D } from "./props";
import timeline from "../data/timeline-dont-delete.json";

export const TL2 = timeline as unknown as Timeline & { gag: Record<string, number> };
const S = Object.fromEntries(TL2.scenes.map((s) => [s.id, s])) as Record<number, { from: number; to: number }>;
const G = TL2.gag;
const W = (l: number, w: string) => wordFrame(l, w, TL2);
const CUE = (n: string) => cueFrame(n, TL2);
const mouth = mouthFrom(TL2);
const LE = (f: number, e: Expr, blinks: number[], look?: [number, number]) => liveExpr(f, e, blinks, { look }, mouth);
const LB = (f: number, p: Pose, amt = 1) => liveBody(f, p, amt, mouth);

const arm = (p: Partial<ArmPose>): ArmPose => ({ ...ARM_REST, ...p });
// episode-specific arm poses (Byte's left arm = frame right)
const A = {
  reachUp: arm({ raise: 2.5, spread: 0.55, twist: 0.2, elbow: 0.35, curl: 0.15 }),
  holdToBin: arm({ raise: 0.7, spread: 1.25, twist: 0.1, elbow: 0.45, wristZ: 0.3, curl: 0.9 }),
  holdUpRead: arm({ raise: 1.45, spread: 0.25, twist: -0.25, elbow: 1.35, wristX: 0.15, curl: 0.9 }),
  lower: arm({ raise: 0.2, spread: 0.35, elbow: 0.5, curl: 0.4 }),
  palmCalm: arm({ raise: 0.85, spread: 0.45, twist: -0.3, elbow: 1.25, wristZ: -0.25, curl: 0.05, thumb: 0.4 }),
  frantic: arm({ raise: 1.6, spread: 1.1, twist: 0.3, elbow: 1.1, curl: 0.1, thumb: 0.5 }),
};

const selfieCam = (f: number, b: { x: number; y: number; z: number; lx: number; ly: number; fov: number }, shake = 1): Cam => {
  const h = handheld(f, shake);
  return { pos: [b.x + h.x, b.y + h.y, b.z], look: [b.lx + h.x * 0.6, b.ly + h.y * 0.6, 0], fov: b.fov, roll: h.roll };
};

// ------------------------------------------------------------------ SCENE 1: storage warning hook
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const warn = CUE("warning-notify");
  const del = W(1, "delete");
  const push = kf(f, [[0, 0], [warn, 0.15], [del - 2, 0.45], [del + 6, 1]], easeOut);
  const pan = kf(f, [[warn - 2, 0], [warn + 8, 1], [W(1, "full") - 2, 1], [W(1, "full") + 8, 0]], easeOut);
  const cam = selfieCam(f, { x: -0.05 + pan * 0.5, y: 2.05, z: 5.7 - push * 1.0, lx: -0.3 + pan * 1.35, ly: 1.62 + push * 0.12 - pan * 0.25, fov: 60 - push * 6 }, 1 + push * 0.6);
  const whip = clamp01((f - (S[2].from - 4)) / 4);
  cam.look = [cam.look[0] - ease(whip) * 0.8, cam.look[1], cam.look[2]];
  const pose = kfPose(f, [
    [0, { ...POSES.selfie, x: -0.3 }],
    [warn, { ...POSES.selfie, x: -0.3 }],
    [warn + 6, { ...POSES.selfie, x: -0.3, headYaw: 0.72, headPitch: 0.05, headRoll: -0.06, yaw: 0.12 }],
    [W(1, "almost"), { ...POSES.selfie, x: -0.3, headYaw: 0.62, headPitch: 0.05, yaw: 0.12 }],
    [W(1, "full") + 4, { ...POSES.selfie, x: -0.3, headYaw: -0.05, lean: 0.16, headRoll: 0.08 }],
    [del - 3, { ...POSES.selfie, x: -0.3, lean: 0.2, headRoll: -0.06 }],
    [W(1, "everything"), { ...POSES.selfie, x: -0.3, lean: 0.24, armL: A.frantic, headRoll: 0.12, headPitch: -0.06 }],
    [S[2].from, { ...POSES.selfie, x: -0.3, lean: 0.2, armL: A.frantic, headRoll: 0.1 }],
  ], easeOut);
  const e = kfExpr(f, [
    [0, { ...EXPR.neutral, mouthSmile: 0.4 }],
    [warn + 1, { ...EXPR.neutral, mouthSmile: 0.4 }],
    [warn + 5, { ...EXPR.shocked, pupilX: 0.75, mouthOpen: 0 }],
    [W(1, "full"), { ...EXPR.shocked, mouthOpen: 0 }],
    [W(1, "time") - 2, { ...EXPR.exasperated }],
    [del - 2, { ...EXPR.excited, eyeScale: 1.22, pupilScale: 0.65, browY: 0.8, mouthSmile: 1, blush: 0 }],
  ], easeOut);
  const look: [number, number] = f > warn + 3 && f < W(1, "full") ? [0.7, 0] : [0, 0];
  return (
    <Stage cam={cam} pose={LB(f, pose)} expr={LE(f, e, [14, 70], look)} bgBlur={5 + whip * 10} fgBlur={whip * 8}
      screenMode={f < warn ? "explorer" : "storage"} screenP={f < warn ? 0 : clamp01((f - warn) / 20)} />
  );
};

// ------------------------------------------------------------------ SCENE 2: frantic deleting gag + freeze-frame
const FLY: { kind: "folder" | FileKind; label?: string; to: [number, number, number]; at: number; rot: number }[] = [
  { kind: "folder", label: "Misc", to: [-1.35, 3.0, 0.9], at: 0, rot: 0.3 },
  { kind: "doc", to: [1.25, 3.05, 0.7], at: 3, rot: -0.35 },
  { kind: "folder", label: "Stuff", to: [1.35, 0.55, 1.1], at: 6, rot: -0.2 },
  { kind: "img", to: [-1.45, 1.35, 1.0], at: 8, rot: 0.25 },
  { kind: "vid", to: [-0.2, 3.55, 0.6], at: 11, rot: 0.1 },
  { kind: "zip", to: [1.3, 2.0, 1.2], at: 14, rot: -0.4 },
  { kind: "music", to: [-1.3, 0.2, 1.3], at: 17, rot: 0.35 },
];
// neat 2x3 arrangement for the "check first" takeaway (scene 3)
const GRID: [number, number, number][] = [
  [0.7, 2.5, 1.0], [1.02, 2.5, 1.0], [0.7, 2.08, 1.0], [1.02, 2.08, 1.0], [0.7, 1.66, 1.0], [1.02, 1.66, 1.0],
];

const IMPORTANT_AT: [number, number, number] = [-1.42, 1.3, 1.35];
const flyPos = (f: number, i: number) => {
  const it = FLY[i];
  const start = G.grab1 - 8 + it.at;
  const t = easeOut(clamp01((f - start) / 14));
  const from: [number, number, number] = [MONITOR.x - 0.3, MONITOR.y + 0.4, MONITOR.z + 0.4];
  const arc = Math.sin(t * Math.PI) * 1.2;
  const bob = Math.sin(f / 30 * 3 + i * 1.7) * 0.06;
  return { p: [from[0] + (it.to[0] - from[0]) * t, from[1] + (it.to[1] - from[1]) * t + arc + bob, from[2] + (it.to[2] - from[2]) * t] as [number, number, number], t };
};

const FlyingFiles: React.FC<{ f: number; organize: number }> = ({ f, organize }) => {
  let g = 0;
  return (
    <>
      {FLY.map((it, i) => {
        const { p, t } = flyPos(f, i);
        if (t <= 0) return null;
        const spin = (1 - organize) * (it.rot + Math.sin(f / 30 * 2 + i) * 0.15);
        if (it.kind === "folder") {
          const k = organize;
          return <Folder3D key={i} label={it.label} position={[p[0], p[1] - k * 6, p[2]]} rotation={[0, 0, spin]} scale={0.62 * Math.min(1, t * 1.5) * (1 - k)} />;
        }
        const gi = g++;
        const target = GRID[gi];
        const k = organize;
        const pos: [number, number, number] = [p[0] + (target[0] - p[0]) * k, p[1] + (target[1] - p[1]) * k, p[2] + (target[2] - p[2]) * k];
        return <FileCard3D key={i} kind={it.kind as FileKind} position={pos} rotation={[0, -0.15 * k, spin]} scale={(0.8 - 0.38 * k) * Math.min(1, t * 1.5)} />;
      })}
    </>
  );
};

const Scene2: React.FC<{ f: number }> = ({ f }) => {
  const frozen = f >= G.notice && f < G.freezeEnd;
  const fp = frozen ? G.notice : f; // pose / animation time stands still during the freeze
  const cam = selfieCam(fp, { x: 0.05, y: 2.0, z: 6.1, lx: -0.2, ly: 1.5, fov: 62 }, 1.6);
  const pose = kfPose(fp, [
    [S[2].from, { ...POSES.rest, x: -0.3, lean: 0.12, headYaw: 0.5, headPitch: -0.2, armL: A.frantic, armR: A.frantic }],
    [G.grab1 - 2, { ...POSES.rest, x: -0.3, lean: 0.08, headYaw: 0.35, headPitch: -0.3, armL: A.reachUp, armR: ARMS.rest }],
    [G.toBin, { ...POSES.rest, x: -0.3, lean: 0.12, yaw: -0.15, headYaw: 0.45, headPitch: 0.18, armL: A.holdToBin, armR: A.frantic }],
    [G.grab2 - 3, { ...POSES.rest, x: -0.3, lean: 0.1, yaw: 0.1, headYaw: -0.3, headPitch: -0.15, armL: A.holdToBin, armR: A.reachUp }],
    [G.notice, { ...POSES.rest, x: -0.3, lean: 0.06, yaw: 0.05, headYaw: -0.38, headPitch: 0.06, headRoll: -0.1, armL: A.holdToBin, armR: A.holdUpRead }],
    [G.freezeEnd + 4, { ...POSES.rest, x: -0.3, lean: 0.06, yaw: 0.05, headYaw: -0.38, headPitch: 0.06, headRoll: -0.1, armL: A.holdToBin, armR: A.holdUpRead }],
    [W(2, "wait") + 4, { ...POSES.rest, x: -0.3, lean: 0.1, headYaw: -0.05, headRoll: 0.1, armL: A.holdToBin, armR: A.holdUpRead }],
    [S[3].from, { ...POSES.rest, x: -0.3, lean: 0.1, headYaw: 0.02, headRoll: 0.14, armL: A.holdToBin, armR: A.holdUpRead }],
  ], easeOut);
  const e = kfExpr(fp, [
    [S[2].from, { ...EXPR.excited, eyeScale: 1.2, pupilScale: 0.65, browY: 0.8, mouthSmile: 1, blush: 0 }],
    [G.grab2, { ...EXPR.excited, eyeScale: 1.2, pupilScale: 0.65, browY: 0.8, mouthSmile: 1, blush: 0, pupilX: -0.6 }],
    [G.notice, { ...EXPR.shocked, eyeScale: 1.3, pupilScale: 0.5, pupilX: -0.55, pupilY: 0.1, mouthOpen: 0.3 }],
    [G.freezeEnd + 6, { ...EXPR.shocked, eyeScale: 1.25, pupilScale: 0.5, pupilX: -0.4, mouthOpen: 0.2 }],
    [W(2, "wait") + 2, { ...EXPR.shocked, eyeScale: 1.2, pupilScale: 0.6, mouthOpen: 0 }],
    [W(2, "maybe"), { ...EXPR.sincere, mouthSmile: -0.1, browL: 0.5, browR: 0.5 }],
  ]);
  const binWobble = Math.sin(fp / 30 * 18) * 0.05 * clamp01((fp - G.toBin) / 4) * (1 - clamp01((fp - G.toBin - 12) / 6));
  const imp = easeOut(clamp01((fp - G.grab2 + 6) / 10));
  const impPos: [number, number, number] = [MONITOR.x + (IMPORTANT_AT[0] - MONITOR.x) * imp, MONITOR.y + 0.4 + (IMPORTANT_AT[1] - MONITOR.y - 0.4) * imp + Math.sin(imp * Math.PI) * 1.0, MONITOR.z + (IMPORTANT_AT[2] - MONITOR.z) * imp];
  // freeze-frame treatment: dramatic push onto the eyes, desaturated world
  const fz = frozen ? easeOut(clamp01((f - G.notice) / 6)) : f >= G.freezeEnd ? 1 - easeOut(clamp01((f - G.freezeEnd) / 8)) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + fz * 0.6})`, transformOrigin: "24% 47%" }}>
      <Stage cam={cam} frameOverride={fp} pose={LB(fp, pose, 1.4)} expr={LE(fp, e, [S[2].from + 2, W(2, "everything") + 6])} bgBlur={5}
        bgFilter={fz > 0.01 ? `saturate(${1 - 0.8 * fz})` : undefined}
        screenMode="explorer" screenP={clamp01((fp - G.grab1 + 8) / 30)}
        fgExtras={<>
          <FlyingFiles f={fp} organize={0} />
          {imp > 0 && <Folder3D label="IMPORTANT STUFF" important position={impPos} rotation={[0.05, 0.4, 0.1 * (1 - imp) + 0.06]} scale={0.78 * Math.min(1, imp * 1.4)} />}
          <TrashBin3D position={[1.05, -0.85, 1.2]} scale={0.95} wobble={binWobble} />
        </>} />
    </AbsoluteFill>
  );
};

const FreezeOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  if (f < G.notice || f >= G.freezeEnd + 6) return null;
  const s = spring({ frame: f - G.notice - 2, fps, config: { damping: 9, stiffness: 260, mass: 0.5 } });
  const out = interpolate(f, [G.freezeEnd, G.freezeEnd + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = interpolate(f, [G.notice, G.notice + 1, G.notice + 4], [0, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 40px rgba(10,6,30,0.85)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${0.3 + 0.7 * s}) rotate(-6deg)`, fontFamily: SANS, fontWeight: 900, fontSize: 104, lineHeight: 1, color: "#fff", background: "#ef4444", padding: "22px 40px 26px", borderRadius: 30, letterSpacing: -1, boxShadow: "0 14px 0 #7f1d1d, 0 30px 70px rgba(0,0,0,0.5)", textAlign: "center" }}>
          DON'T DELETE<br />THAT!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SCENE 3: the useful takeaway
const Scene3: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[3].from;
  const figure = W(3, "figure");
  const organize = easeOut(clamp01((f - figure + 2) / 16));
  const turnAway = W(3, "space") + 6;
  const whip = clamp01((f - (S[4].from - 6)) / 6);
  const push = kf(f, [[t0, 0], [figure, 0.6], [S[4].from, 1]]);
  const cam = selfieCam(f, { x: 0.15, y: 2.05, z: 5.6 - push * 0.6, lx: 0.0 + ease(whip) * 3.5, ly: 1.62, fov: 56 }, 0.9);
  const pose = kfPose(f, [
    [t0, { ...POSES.rest, x: -0.58, lean: 0.1, headRoll: 0.14, armL: A.holdToBin, armR: A.holdUpRead }],
    [t0 + 10, { ...POSES.rest, x: -0.58, lean: 0.04, headRoll: 0.05, armL: A.lower, armR: A.lower }],
    [W(3, "random"), { ...POSES.rest, x: -0.58, headRoll: -0.08, headPitch: -0.03, armR: A.palmCalm, armL: ARMS.rest }],
    [figure, { ...POSES.rest, x: -0.58, yaw: 0.2, headYaw: 0.1, headRoll: 0.06, armL: ARMS.pointSide, armR: ARMS.rest }],
    [turnAway, { ...POSES.rest, x: -0.58, yaw: 0.3, headYaw: 0.35, headRoll: 0.04, armL: ARMS.pointBack, armR: ARMS.rest }],
  ]);
  const e = kfExpr(f, [
    [t0, { ...EXPR.sincere, eyeScale: 1.1 }],
    [t0 + 12, EXPR.curious],
    [W(3, "deleting"), { ...EXPR.smug, mouthSmile: 0.35 }],
    [figure, EXPR.sincere],
    [W(3, "actually"), { ...EXPR.curious, pupilX: 0.15 }],
    [W(3, "space"), EXPR.happy],
  ]);
  // the IMPORTANT STUFF folder is set down (lowered out of frame) at the start of the scene
  const down = ease(clamp01((f - t0 - 2) / 14));
  return (
    <Stage cam={cam} pose={LB(f, pose)} expr={LE(f, e, [t0 + 20, W(3, "figure") - 4, W(3, "space") + 3])} bgBlur={6 + whip * 12} fgBlur={whip * 10}
      screenMode="explorer" screenP={1}
      fgExtras={<>
        <FlyingFiles f={f} organize={organize} />
        {down < 1 && <Folder3D label="IMPORTANT STUFF" important position={[IMPORTANT_AT[0], IMPORTANT_AT[1] - down * 3.2, IMPORTANT_AT[2]]} rotation={[0.05, 0.4, 0.06]} scale={0.78} />}
      </>} />
  );
};

// ------------------------------------------------------------------ SCENE 4: real Noah storage diagnostics
const H = { "IMG_0585.jpeg": 989, "IMG_0587.jpeg": 985, "IMG_0588.jpeg": 977, "IMG_0593.jpeg": 985 } as const;
const shot = (img: keyof typeof H, from: number, to: number, f0: Shot["f0"], f1: Shot["f1"]): Shot => ({ img, from, to, f0, f1, h: H[img] });
const UI_FROM = S[4].from + 16;
const checksF = W(4, "checks");
const showsF = W(4, "shows");
const recF = W(4, "recommends");
const SHOTS: Shot[] = [
  shot("IMG_0585.jpeg", UI_FROM, checksF + 6, { cx: 700, cy: 290, w: 760 }, { cx: 690, cy: 285, w: 640 }),
  shot("IMG_0587.jpeg", checksF + 6, showsF - 2, { cx: 690, cy: 285, w: 660 }, { cx: 700, cy: 285, w: 640 }),
  shot("IMG_0588.jpeg", showsF - 2, recF - 6, { cx: 752, cy: 330, w: 760 }, { cx: 752, cy: 380, w: 730 }),
  shot("IMG_0588.jpeg", recF - 6, S[5].from + 6, { cx: 752, cy: 380, w: 730 }, { cx: 690, cy: 680, w: 620 }),
];
const HL: Highlight[] = [
  { img: "IMG_0585.jpeg", from: UI_FROM + 14, to: checksF + 6, x: 400, y: 292, w: 230, h: 40, color: "#A78BFA" },
  { img: "IMG_0587.jpeg", from: checksF + 10, to: showsF - 2, x: 420, y: 178, w: 545, h: 40, style: "marker" },
  { img: "IMG_0587.jpeg", from: checksF + 16, to: showsF - 2, x: 420, y: 216, w: 470, h: 40, style: "marker" },
  // the genuine storage findings: C: drive free + old installers in Downloads
  { img: "IMG_0588.jpeg", from: showsF + 4, to: recF - 6, x: 585, y: 330, w: 168, h: 98 },
  { img: "IMG_0588.jpeg", from: showsF + 10, to: recF - 6, x: 760, y: 330, w: 168, h: 98 },
  // the genuine storage recommendations
  { img: "IMG_0588.jpeg", from: recF, to: S[5].from + 6, x: 396, y: 626, w: 520, h: 52, color: "#A78BFA" },
  { img: "IMG_0588.jpeg", from: recF + 6, to: S[5].from + 6, x: 396, y: 690, w: 520, h: 52, color: "#A78BFA" },
];

const Scene4Monitor: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[4].from;
  const k = ease(clamp01((f - t0) / 18));
  const whipIn = 1 - easeOut(clamp01((f - t0) / 6));
  const cam: Cam = {
    pos: [1.6 - k * 0.1, 1.1 - k * 0.1, 3.2 - k * 1.6],
    look: [MONITOR.x - whipIn * 3, MONITOR.y + 0.05, MONITOR.z], fov: 52 - k * 10,
  };
  return <Stage cam={cam} pose={null} expr={EXPR.neutral} bgBlur={whipIn * 18} screenMode="noah" screenP={1} screenImg="ui/IMG_0585.jpeg" />;
};

const UIScene: React.FC<{ f: number }> = ({ f }) => {
  const appear = easeOut(clamp01((f - UI_FROM + 8) / 12));
  const out = 1 - clamp01((f - S[5].from) / 6);
  const pipPose = kfPose(f, [
    [UI_FROM, { ...POSES.rest, armL: ARMS.pointUpish }],
    [checksF, { ...POSES.rest, headRoll: 0.08, armL: ARMS.pointUpish }],
    [showsF, { ...POSES.thinking }],
    [recF, { ...POSES.rest, headRoll: -0.1, armL: ARMS.pointUpish, lean: 0.06 }],
  ]);
  const pipExpr = kfExpr(f, [[UI_FROM, EXPR.curious], [checksF, EXPR.excited], [showsF, EXPR.curious], [recF, EXPR.happy]]);
  return (
    <AbsoluteFill style={{ opacity: appear * out, transform: `scale(${1.15 - 0.15 * appear})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 40%, #fbf8f2 0%, #efe9df 50%, #e3dbf3 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(99,102,241,0.14) 2px, transparent 2px)", backgroundSize: "36px 36px", opacity: 0.6 }} />
      <div style={{ position: "absolute", left: 40, top: 350 }}>
        <UIViewport vw={1000} vh={750} shots={SHOTS} highlights={HL}
          cursor={{ img: "IMG_0588.jpeg", keys: [{ f: recF - 4, x: 960, y: 560 }, { f: recF + 10, x: 860, y: 712 }] }} />
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 1330, height: 560, borderRadius: 400, background: "radial-gradient(50% 50% at 50% 55%, rgba(139,92,246,0.35), rgba(139,92,246,0) 70%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1190 }}>
        <ByteLayer width={1080} height={730} cam={{ pos: [0, 1.75, 6.2], look: [0, 1.5, 0], fov: 33 }} pose={LB(f, pipPose)} expr={LE(f, pipExpr, [UI_FROM + 18, showsF + 8], [0, 0.35])} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SCENE 5: you stay in control + CTA
const END_FROM = W(5, "check") + 12;
const approveF = CUE("approve-click");
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[5].from;
  const check = W(5, "check");
  const pushIn = kf(f, [[check - 4, 0], [check + 8, 1]], easeOut);
  const end = ease(clamp01((f - END_FROM) / 18));
  const whipIn = 1 - easeOut(clamp01((f - t0) / 6));
  const cam = selfieCam(f, { x: -0.05, y: 2.05 - end * 0.1, z: 5.6 - pushIn * 0.6 + end * 0.9, lx: -0.25 + whipIn * 4, ly: 1.6 - end * 1.25, fov: 60 - pushIn * 6 }, 1 - end * 0.6);
  const pose = kfPose(f, [
    [t0, { ...POSES.selfie, x: -0.2, headRoll: -0.06 }],
    [W(5, "nothing"), { ...POSES.selfie, x: -0.2, headRoll: 0.08, armL: A.palmCalm }],
    [W(5, "approve") - 3, { ...POSES.selfie, x: -0.2, headRoll: -0.08, headYaw: 0.12, armL: ARMS.pointUpish }],
    [check - 3, { ...POSES.selfie, x: -0.2, armL: ARMS.thumbsHigh, headRoll: 0.1 }],
    [END_FROM, { ...POSES.selfie, x: -0.1, armL: ARMS.thumbsHigh, headRoll: 0.12, lean: 0.04 }],
    [TL2.durationInFrames, { ...POSES.selfie, x: -0.1, armL: ARMS.thumbsHigh, headRoll: 0.06 }],
  ], easeOut);
  const e = kfExpr(f, [[t0, EXPR.sincere], [W(5, "approve") - 4, { ...EXPR.smug, pupilX: 0.3, pupilY: 0.4 }], [check - 4, EXPR.happy]]);
  return (
    <>
      <Stage cam={cam} pose={LB(f, pose, 1 - end * 0.5)} expr={LE(f, e, [t0 + 12, check + 20, END_FROM + 40])} bgBlur={6 + end * 6 + whipIn * 16} fgBlur={whipIn * 14}
        screenMode="noah" screenP={1} screenImg="ui/IMG_0593.jpeg" />
      <ApprovalCard f={f} />
      <EndCard from={END_FROM} />
    </>
  );
};

// genuine approval dialog, shown while Byte says "nothing changes until I approve it"
const ApprovalCard: React.FC<{ f: number }> = ({ f }) => {
  const from = W(5, "nothing") - 2, to = W(5, "check") - 4;
  if (f < from - 2 || f > to + 8) return null;
  const a = easeOut(clamp01((f - from) / 9)) * (1 - clamp01((f - to) / 8));
  return (
    <div style={{ position: "absolute", left: 90, top: 300, opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.9 + 0.1 * a}) rotate(-2deg)` }}>
      <UIViewport vw={900} vh={420} shots={[{ img: "IMG_0593.jpeg", from: from - 10, to: to + 20, f0: { cx: 590, cy: 510, w: 600 }, f1: { cx: 590, cy: 510, w: 560 }, h: 985 }]}
        highlights={[{ img: "IMG_0593.jpeg", from: approveF - 8, to: to + 20, x: 537, y: 563, w: 120, h: 50, color: "#FFB547" }]}
        cursor={{ img: "IMG_0593.jpeg", keys: [{ f: from + 4, x: 487, y: 500 }, { f: approveF - 4, x: 603, y: 585 }, { f: approveF, x: 603, y: 585, click: true }] }} />
    </div>
  );
};

// ------------------------------------------------------------------ text
const HEADLINES: Headline[] = [
  { from: 0, to: CUE("warning-notify") - 2, text: "DON'T DELETE THAT!", hi: ["DELETE"], y: 190, rot: -3, size: 72 },
  { from: CUE("warning-notify") + 2, to: S[2].from - 2, text: "STORAGE ALMOST FULL?!", hi: ["FULL?!"], y: 190, rot: -2 },
  { from: W(3, "before") + 4, to: S[4].from - 4, text: "DON'T DELETE RANDOM FILES.", hi: ["RANDOM"], y: 175, size: 58, rot: -1 },
  { from: W(3, "figure"), to: S[4].from - 4, text: "CHECK FIRST.", hi: ["CHECK", "FIRST"], y: 345, size: 84, rot: 2 },
  { from: W(4, "that's") + 6, to: showsF - 2, text: "KNOW WHAT'S HAPPENING.", hi: ["KNOW"], y: 150, size: 58, rot: -1 },
  { from: showsF, to: S[5].from - 2, text: "SEE WHAT NOAH RECOMMENDS.", hi: ["NOAH"], y: 150, size: 58, rot: 1 },
];
const KEYWORDS = ["storage", "full", "everything", "delete", "deleting", "random", "space", "noah", "checks", "recommends", "nothing", "approve", "check", "stuff"];

export const DontDeleteThat: React.FC = () => {
  const f = useCurrentFrame();
  const inUI = f >= UI_FROM - 8 && f < S[5].from + 6;
  const capY = inUI ? 1118 : f >= END_FROM ? 150 : 1330;
  const flash = interpolate(f, [S[5].from - 1, S[5].from + 1, S[5].from + 4], [0, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const frozen = f >= G.notice && f < G.freezeEnd;
  return (
    <AbsoluteFill style={{ background: "#0d0f1c" }}>
      <Fonts />
      {f < S[2].from && <Scene1 f={f} />}
      {f >= S[2].from && f < S[3].from && <Scene2 f={f} />}
      {f >= S[3].from && f < S[4].from && <Scene3 f={f} />}
      {f >= S[4].from && f < UI_FROM + 6 && <Scene4Monitor f={f} />}
      {inUI && <UIScene f={f} />}
      {f >= S[5].from && <Scene5 f={f} />}
      <FreezeOverlay f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <Headlines items={HEADLINES} />
      {!frozen && <DialogueCaptions y={capY} tl={TL2} keywords={KEYWORDS} size={f >= END_FROM ? 60 : 74} />}
      <Audio src={staticFile("audio/dont-delete/mix.wav")} />
    </AbsoluteFill>
  );
};
