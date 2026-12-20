import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Pose } from "../byte/Byte";
import { EXPR, Expr } from "../byte/face";
import { ARMS, POSES } from "../byte/poses";
import { clamp01, ease, easeOut, handheld, kf, kfExpr, kfPose, liveBody, liveExpr, mouthFrom, Timeline, wordFrame } from "../anim";
import { ByteLayer, Cam, Stage } from "../scene/Stage";
import { DialogueCaptions } from "../components/Captions";
import { Highlight, Shot, UIViewport } from "../components/UIViewport";
import { EndCard } from "../components/EndCard";
import { Fonts } from "../components/Fonts";
import { CommentCard, FeatureTitle, QuizCard } from "./Interactive";
import timeline from "../data/timeline-features.json";

export const TL4 = timeline as unknown as Timeline;
const S = Object.fromEntries(TL4.scenes.map((s) => [s.id, s])) as Record<number, { from: number; to: number }>;
const W = (l: number, w: string) => wordFrame(l, w, TL4);
const CUE = (n: string) => TL4.cues.find((c) => c.name === n)!.frame;
const mouth = mouthFrom(TL4);
const LE = (f: number, e: Expr, blinks: number[], look?: [number, number]) => liveExpr(f, e, blinks, { look }, mouth);
const LB = (f: number, p: Pose, amt = 1) => liveBody(f, p, amt, mouth);

const selfieCam = (f: number, b: { x: number; y: number; z: number; lx: number; ly: number; fov: number }, shake = 1): Cam => {
  const h = handheld(f, shake);
  return { pos: [b.x + h.x, b.y + h.y, b.z], look: [b.lx + h.x * 0.6, b.ly + h.y * 0.6, 0], fov: b.fov, roll: h.roll };
};

// ------------------------------------------------------------------ key frames
const F1 = S[2].from; // feature 1 starts with the UI
const F2 = W(3, "two") - 6;
const F3 = W(4, "three") - 6;
const F4 = W(5, "four") - 6;
const REVEAL_FROM = S[3].from;
const REVEAL_AT = CUE("quiz-answer-correct");
const F5 = S[4].from;
const UI_END = S[5].from;
const END_FROM = W(8, "free") - 4;

// ------------------------------------------------------------------ SCENE 1: quiz hook (selfie)
const Scene1: React.FC<{ f: number }> = ({ f }) => {
  const push = kf(f, [[0, 0], [W(1, "comment"), 0.4], [CUE("countdown-0"), 1]], easeOut);
  const whip = clamp01((f - (S[2].from - 5)) / 5);
  const cam = selfieCam(f, { x: 0.0, y: 2.25, z: 6.2 - push * 0.6, lx: -0.2 + ease(whip) * 3, ly: 2.4 - push * 0.05, fov: 60 }, 1);
  const pose = kfPose(f, [
    [0, { ...POSES.rest, x: -0.2, armL: ARMS.wave, headRoll: 0.1 }],
    [W(1, "does") - 2, { ...POSES.rest, x: -0.2, armL: ARMS.pointUpish, headPitch: -0.12, headRoll: -0.05 }],
    [W(1, "without"), { ...POSES.thinking, x: -0.2, headPitch: -0.1, headRoll: 0.14 }],
    [W(1, "comment") - 2, { ...POSES.rest, x: -0.2, lean: 0.12, armL: ARMS.gestureOpen, armR: ARMS.gestureOpen }],
    [CUE("countdown-0"), { ...POSES.rest, x: -0.2, lean: 0.06, armL: ARMS.pointUpish, headRoll: 0.08 }],
    [S[2].from, { ...POSES.rest, x: -0.2, lean: 0.06, armL: ARMS.pointUpish, headRoll: -0.06, yaw: 0.2 }],
  ], easeOut);
  const bounce = f > CUE("countdown-0") ? Math.abs(Math.sin((f - CUE("countdown-0")) / 13 * Math.PI)) * 0.08 : 0;
  pose.y += bounce;
  const e = kfExpr(f, [
    [0, EXPR.excited],
    [W(1, "does"), { ...EXPR.curious, pupilY: 0.6 }],
    [W(1, "without"), { ...EXPR.smug, pupilY: 0.3 }],
    [W(1, "comment"), EXPR.excited],
    [CUE("countdown-0"), { ...EXPR.happy, pupilY: 0.5 }],
  ]);
  return (
    <Stage cam={cam} pose={LB(f, pose)} expr={LE(f, e, [40, 100, 150])} bgBlur={6 + whip * 12} fgBlur={whip * 8}
      screenMode="noah" screenP={1} screenImg="ui-light/IMG_0583.png" />
  );
};

// ------------------------------------------------------------------ SCENES 2-4: genuine Noah UI (light re-theme) + facecam
const H = { "IMG_0583.png": 998, "IMG_0585.png": 989, "IMG_0586.png": 985, "IMG_0587.png": 985, "IMG_0588.png": 977, "IMG_0592.png": 982, "IMG_0593.png": 985, "IMG_0595.png": 970 } as const;
const shot = (img: keyof typeof H, from: number, to: number, f0: Shot["f0"], f1: Shot["f1"]): Shot => ({ img, from, to, f0, f1, h: H[img] });
const mid1 = W(2, "problem");
const mid4 = W(5, "and") - 2;
const SHOTS: Shot[] = [
  // 1 describe it: the real input, then the real message
  shot("IMG_0583.png", F1, mid1, { cx: 750, cy: 690, w: 830 }, { cx: 750, cy: 698, w: 805 }),
  shot("IMG_0583.png", mid1, F2, { cx: 750, cy: 698, w: 805 }, { cx: 860, cy: 245, w: 640 }),
  // 2 shows its work: checks accumulating (consecutive real frames)
  shot("IMG_0585.png", F2, F2 + 26, { cx: 700, cy: 270, w: 700 }, { cx: 700, cy: 275, w: 660 }),
  shot("IMG_0586.png", F2 + 26, F2 + 50, { cx: 700, cy: 275, w: 660 }, { cx: 700, cy: 280, w: 650 }),
  shot("IMG_0587.png", F2 + 50, F3, { cx: 700, cy: 280, w: 650 }, { cx: 700, cy: 290, w: 640 }),
  // 3 explains it
  shot("IMG_0588.png", F3, F4, { cx: 748, cy: 215, w: 760 }, { cx: 750, cy: 300, w: 760 }),
  // 4 plan + "tell Noah to do it differently"
  shot("IMG_0588.png", F4, mid4, { cx: 690, cy: 600, w: 640 }, { cx: 690, cy: 650, w: 620 }),
  shot("IMG_0592.png", mid4, REVEAL_FROM, { cx: 750, cy: 670, w: 820 }, { cx: 750, cy: 694, w: 760 }),
  // 5 reports back
  shot("IMG_0595.png", F5 - 16, UI_END + 6, { cx: 750, cy: 400, w: 760 }, { cx: 750, cy: 470, w: 740 }),
];
const HL: Highlight[] = [
  { img: "IMG_0583.png", from: F1 + 14, to: mid1, x: 375, y: 904, w: 753, h: 64, color: "#8B5CF6" },
  { img: "IMG_0583.png", from: mid1 + 10, to: F2, x: 937, y: 55, w: 191, h: 53, color: "#F59E0B" },
  { img: "IMG_0585.png", from: F2 + 10, to: F2 + 26, x: 405, y: 180, w: 300, h: 150, color: "#8B5CF6" },
  { img: "IMG_0586.png", from: F2 + 26, to: F2 + 50, x: 405, y: 180, w: 560, h: 190, color: "#8B5CF6" },
  { img: "IMG_0587.png", from: F2 + 50, to: F3, x: 405, y: 180, w: 600, h: 190, color: "#8B5CF6" },
  { img: "IMG_0588.png", from: F3 + 8, to: F4, x: 398, y: 150, w: 640, h: 40, style: "marker", color: "#F59E0B" },
  { img: "IMG_0588.png", from: F3 + 14, to: F4, x: 398, y: 190, w: 700, h: 40, style: "marker", color: "#F59E0B" },
  { img: "IMG_0588.png", from: F3 + 28, to: F4, x: 404, y: 330, w: 690, h: 98, color: "#8B5CF6" },
  ...[0, 1, 2, 3].map((i) => ({ img: "IMG_0588.png", from: F4 + 6 + i * 4, to: mid4, x: 396, y: 497 + i * 64.5, w: 520, h: 52, color: "#8B5CF6" })),
  { img: "IMG_0592.png", from: mid4 + 6, to: REVEAL_FROM, x: 375, y: 873, w: 747, h: 60, color: "#F59E0B" },
  { img: "IMG_0592.png", from: mid4 + 14, to: REVEAL_FROM, x: 405, y: 940, w: 685, h: 26, style: "marker", color: "#8B5CF6" },
  { img: "IMG_0595.png", from: F5 + 8, to: UI_END + 6, x: 398, y: 322, w: 700, h: 150, color: "#10B981" },
  { img: "IMG_0595.png", from: F5 + 18, to: UI_END + 6, x: 402, y: 540, w: 693, h: 112, color: "#10B981" },
];
const REVEAL_SHOT: Shot[] = [shot("IMG_0593.png", REVEAL_FROM - 6, F5 + 6, { cx: 590, cy: 515, w: 760 }, { cx: 590, cy: 512, w: 640 })];
const REVEAL_HL: Highlight[] = [{ img: "IMG_0593.png", from: REVEAL_AT, to: F5 + 6, x: 345, y: 390, w: 485, h: 245, color: "#10B981" }];

const UIScene: React.FC<{ f: number }> = ({ f }) => {
  const appear = easeOut(clamp01((f - F1 + 4) / 12));
  const out = 1 - clamp01((f - UI_END) / 6);
  const inReveal = f >= REVEAL_FROM && f < F5;
  const rv = easeOut(clamp01((f - REVEAL_FROM) / 8)) * (1 - easeOut(clamp01((f - F5 + 6) / 8)));
  const pipPose = kfPose(f, [
    [F1, { ...POSES.rest, armL: ARMS.pointUpish }],
    [F2, { ...POSES.rest, headRoll: 0.08, armL: ARMS.pointUpish }],
    [F3, { ...POSES.thinking }],
    [F4, { ...POSES.rest, headRoll: -0.1, armL: ARMS.gestureOpen, armR: ARMS.gestureOpen }],
    [REVEAL_AT - 4, { ...POSES.rest, lean: 0.08, headRoll: 0.05 }],
    [REVEAL_AT + 2, { ...POSES.rest, armL: ARMS.thumbsHigh, armR: ARMS.wave, headRoll: -0.1 }],
    [F5, { ...POSES.rest, armL: ARMS.pointUpish, headRoll: 0.06 }],
  ], easeOut);
  const pipExpr = kfExpr(f, [
    [F1, EXPR.curious], [F2, EXPR.excited], [F3, { ...EXPR.curious, pupilY: 0.5 }], [F4, EXPR.sincere],
    [REVEAL_FROM, { ...EXPR.smug, pupilY: 0.4 }], [REVEAL_AT + 1, EXPR.happy], [F5, EXPR.excited],
  ]);
  return (
    <AbsoluteFill style={{ opacity: appear * out, transform: `scale(${1.12 - 0.12 * appear})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 40%, #fbf8f2 0%, #efe9df 50%, #e3dbf3 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(99,102,241,0.14) 2px, transparent 2px)", backgroundSize: "36px 36px", opacity: 0.6 }} />
      <div style={{ position: "absolute", left: 40, top: 350, opacity: 1 - rv, transform: `translateY(${rv * 80}px)` }}>
        <UIViewport dir="ui-light" vw={1000} vh={750} shots={SHOTS} highlights={HL} />
      </div>
      {inReveal && (
        <div style={{ position: "absolute", left: 40, top: 760, opacity: rv, transform: `translateY(${(1 - rv) * 60}px)` }}>
          <UIViewport dir="ui-light" vw={1000} vh={380} shots={REVEAL_SHOT} highlights={REVEAL_HL} />
        </div>
      )}
      <div style={{ position: "absolute", left: 140, right: 140, top: 1360, height: 540, borderRadius: 400, background: "radial-gradient(50% 50% at 50% 55%, rgba(139,92,246,0.35), rgba(139,92,246,0) 70%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1235 }}>
        <ByteLayer width={1080} height={690} cam={{ pos: [0, 1.75, 6.4], look: [0, 1.45, 0], fov: 33 }} pose={LB(f, pipPose)} expr={LE(f, pipExpr, [F1 + 18, F3 + 10, F4 + 20, F5 + 8], [0, 0.35])} />
      </div>
      <FeatureTitle f={f} n={1} from={F1} to={F2} sub="“What's broken? Tell Noah and hit go.”" />
      <FeatureTitle f={f} n={2} from={F2} to={F3} sub="Watch the checks as they run" />
      <FeatureTitle f={f} n={3} from={F3} to={F4} sub="The situation + what it checked" />
      <FeatureTitle f={f} n={4} from={F4} to={REVEAL_FROM} sub="“…or tell Noah to do it differently”" />
      <QuizCard f={f} from={REVEAL_FROM} to={F5} revealAt={REVEAL_AT} compact />
      <FeatureTitle f={f} n={5} from={F5} to={UI_END + 6} sub="What it did + what's still on" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SCENE 5: comment prompt + CTA (selfie)
const Scene5: React.FC<{ f: number }> = ({ f }) => {
  const t0 = S[5].from;
  const end = ease(clamp01((f - END_FROM) / 18));
  const whipIn = 1 - easeOut(clamp01((f - t0) / 6));
  const pushIn = kf(f, [[END_FROM - 8, 0], [END_FROM + 6, 1]], easeOut);
  const cam = selfieCam(f, { x: 0.0, y: 2.25 - end * 0.2, z: 6.2 - pushIn * 0.4 + end * 0.9, lx: -0.2 + whipIn * 4, ly: 2.4 - end * 2.0, fov: 60 }, 1 - end * 0.6);
  const pose = kfPose(f, [
    [t0, { ...POSES.rest, x: -0.2, armL: ARMS.pointUpish, headRoll: 0.08 }],
    [W(8, "comment") - 2, { ...POSES.rest, x: -0.2, lean: 0.1, armL: ARMS.gestureOpen, armR: ARMS.gestureOpen, headRoll: -0.06 }],
    [END_FROM, { ...POSES.rest, x: -0.1, armL: ARMS.thumbsHigh, headRoll: 0.12 }],
    [TL4.durationInFrames, { ...POSES.rest, x: -0.1, armL: ARMS.thumbsHigh, headRoll: 0.06 }],
  ], easeOut);
  const e = kfExpr(f, [[t0, { ...EXPR.curious, pupilY: 0.5 }], [W(8, "comment"), EXPR.excited], [END_FROM, EXPR.happy]]);
  return (
    <>
      <Stage cam={cam} pose={LB(f, pose, 1 - end * 0.5)} expr={LE(f, e, [t0 + 12, END_FROM + 30])} bgBlur={6 + end * 6 + whipIn * 16} fgBlur={whipIn * 14}
        screenMode="noah" screenP={1} screenImg="ui-light/IMG_0595.png" />
      <CommentCard f={f} from={t0 + 2} to={END_FROM + 4} pickAt={W(8, "comment")} />
      <EndCard from={END_FROM} />
    </>
  );
};

const KEYWORDS = ["quiz", "noah", "without", "asking", "yes", "no", "describe", "work", "checks", "explains", "plain", "english", "plan", "differently", "ok", "exactly", "comment", "first", "onnoah.app"];

export const Features: React.FC = () => {
  const f = useCurrentFrame();
  const inUI = f >= F1 - 4 && f < UI_END + 6;
  const capY = inUI ? 1186 : f >= END_FROM ? 150 : 1420;
  const flash = interpolate(f, [S[5].from - 1, S[5].from + 1, S[5].from + 4], [0, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0d0f1c" }}>
      <Fonts />
      {f < S[2].from + 6 && <Scene1 f={f} />}
      {inUI && <UIScene f={f} />}
      {f >= S[5].from && <Scene5 f={f} />}
      <QuizCard f={f} from={4} to={S[2].from - 2} countdownAt={CUE("countdown-0")} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <DialogueCaptions y={capY} tl={TL4} keywords={KEYWORDS} size={f >= END_FROM ? 60 : inUI ? 64 : 72} />
      <Audio src={staticFile("audio/features/mix.wav")} />
    </AbsoluteFill>
  );
};
