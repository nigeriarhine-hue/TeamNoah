import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, Stage } from "../scene/Stage";
import { EXPR, Expr } from "../byte/face";
import { ARMS, POSES } from "../byte/poses";
import { Pose } from "../byte/Byte";
import { Fonts, SANS } from "../components/Fonts";
import { Headline, NoahBadge } from "../Thumbnail";
import { UIViewport } from "../components/UIViewport";

// Dedicated thumbnail art for episode 4 (not a video frame).
const excited: Expr = { ...EXPR.excited, eyeScale: 1.22, pupilY: 0.55, pupilX: 0.2, mouthOpen: 0.55, mouthSmile: 1, blush: 0.6 };
const pose: Pose = { ...POSES.rest, headRoll: -0.08, headPitch: -0.08, lean: 0.04, armL: ARMS.pointUpish, armR: ARMS.wave };

const UICard: React.FC<{ w: number; h: number; rot: number }> = ({ w, h, rot }) => (
  <div style={{ transform: `rotate(${rot}deg)`, borderRadius: 34, boxShadow: "0 30px 70px rgba(0,0,0,0.45)" }}>
    <UIViewport dir="ui-light" vw={w} vh={h} shots={[{ img: "IMG_0588.png", from: -10, to: 10, f0: { cx: 700, cy: 600, w: 640 }, f1: { cx: 700, cy: 600, w: 640 }, h: 977 }]}
      highlights={[0, 1, 2, 3].map((i) => ({ img: "IMG_0588.png", from: -20, to: 20, x: 396, y: 497 + i * 64.5, w: 520, h: 52, color: "#8B5CF6" }))} />
  </div>
);

const Sticker: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div style={{ display: "inline-block", transform: `rotate(8deg) scale(${scale})`, fontFamily: SANS, fontWeight: 900, fontSize: 52, letterSpacing: 2, color: "#1A1D61", background: "#FFB547", padding: "14px 30px", borderRadius: 22, boxShadow: "0 8px 0 #b7791f, 0 18px 40px rgba(0,0,0,0.4)" }}>
    + QUIZ INSIDE
  </div>
);

const Scene: React.FC<{ cam: Cam; byteX: number; children: React.ReactNode }> = ({ cam, byteX, children }) => (
  <AbsoluteFill style={{ background: "#0d0f1c" }}>
    <Fonts />
    <Stage cam={cam} pose={{ ...pose, x: byteX, y: -0.35 }} expr={excited} bgBlur={5} screenMode="noah" screenP={1} screenImg="ui-light/IMG_0588.png" />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 200px rgba(10,6,40,0.6)" }} />
    {children}
  </AbsoluteFill>
);

export const FTThumbShorts: React.FC = () => (
  <Scene cam={{ pos: [0.1, 2.0, 6.4], look: [0.25, 2.05, 0], fov: 60, roll: -0.02 }} byteX={-0.55}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,10,46,0.9) 0%, rgba(14,10,46,0.45) 30%, rgba(0,0,0,0) 42%)" }} />
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <NoahBadge scale={1.05} />
    </div>
    <div style={{ position: "absolute", top: 190, left: 60, right: 60, textAlign: "center", transform: "rotate(-3deg)" }}>
      <Headline size={138} lines={["5 THINGS", "NOAH DOES", "FOR YOUR PC"]} hiLine={1} />
    </div>
    <div style={{ position: "absolute", top: 1190, right: 36 }}>
      <UICard w={540} h={400} rot={5} />
    </div>
    <div style={{ position: "absolute", top: 1640, right: 70 }}>
      <Sticker />
    </div>
  </Scene>
);

export const FTThumbLandscape: React.FC = () => (
  <Scene cam={{ pos: [0.2, 1.7, 7.0], look: [1.1, 1.45, 0], fov: 46, roll: -0.02 }} byteX={-1.05}>
    <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(14,10,46,0.9) 0%, rgba(14,10,46,0.55) 44%, rgba(0,0,0,0) 64%)" }} />
    <div style={{ position: "absolute", top: 50, right: 50, width: 700, textAlign: "right", transform: "rotate(-2deg)" }}>
      <Headline size={96} lines={["5 THINGS", "NOAH DOES", "FOR YOUR PC"]} hiLine={1} />
    </div>
    <div style={{ position: "absolute", top: 372, left: 830 }}>
      <UICard w={320} h={220} rot={-4} />
    </div>
    <div style={{ position: "absolute", top: 36, left: 30 }}>
      <Sticker scale={0.62} />
    </div>
    <div style={{ position: "absolute", bottom: 40, right: 50 }}>
      <NoahBadge scale={0.9} />
    </div>
  </Scene>
);
