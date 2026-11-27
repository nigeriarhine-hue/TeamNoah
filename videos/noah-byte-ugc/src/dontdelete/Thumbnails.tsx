import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, Stage } from "../scene/Stage";
import { EXPR, Expr } from "../byte/face";
import { POSES } from "../byte/poses";
import { ARM_REST, ArmPose, Pose } from "../byte/Byte";
import { Fonts, SANS } from "../components/Fonts";
import { Headline, NoahBadge } from "../Thumbnail";
import { FileCard3D, Folder3D } from "./props";

// Dedicated thumbnail art for episode 2 (not a video frame).
const shocked: Expr = { ...EXPR.shocked, eyeScale: 1.32, pupilScale: 0.5, browY: 1.0, pupilX: -0.5, pupilY: 0.05, mouthOpen: 0.75, mouthW: 0.8 };
const arm = (p: Partial<ArmPose>): ArmPose => ({ ...ARM_REST, ...p });
const pose: Pose = {
  ...POSES.rest, lean: 0.04, headYaw: -0.2, headRoll: -0.08,
  armR: arm({ raise: 1.45, spread: 0.25, twist: -0.25, elbow: 1.35, wristX: 0.15, curl: 0.9 }), // gripping the folder
  armL: arm({ raise: 1.0, spread: 0.8, twist: -0.3, elbow: 1.5, wristX: 0.73, curl: 0.05, thumb: 0.45 }), // hand up: "whoa!"
};

const Thumb: React.FC<{ cam: Cam; byteX: number; folderAt: [number, number, number]; folderScale: number; children: React.ReactNode }> = ({ cam, byteX, folderAt, folderScale, children }) => (
  <AbsoluteFill style={{ background: "#0d0f1c" }}>
    <Fonts />
    <Stage cam={cam} pose={{ ...pose, x: byteX, y: -0.3 }} expr={shocked} bgBlur={2} screenMode="storage" screenP={1}
      fgExtras={<>
        <Folder3D label="IMPORTANT STUFF" important position={folderAt} rotation={[0.05, 0.35, 0.08]} scale={folderScale} />
        <FileCard3D kind="doc" position={[folderAt[0] + 2.6, folderAt[1] + 1.3, folderAt[2] - 0.6]} rotation={[0, -0.3, -0.3]} scale={0.6} />
        <FileCard3D kind="img" position={[folderAt[0] + 2.9, folderAt[1] + 0.2, folderAt[2] - 0.4]} rotation={[0, -0.3, 0.25]} scale={0.55} />
      </>} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 200px rgba(10,6,40,0.6)" }} />
    {children}
  </AbsoluteFill>
);

const WarningPill: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 16 * scale, background: "#ef4444", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 40 * scale, letterSpacing: 1, padding: `${14 * scale}px ${30 * scale}px`, borderRadius: 999, boxShadow: `0 ${8 * scale}px 0 #7f1d1d, 0 20px 50px rgba(0,0,0,0.45)` }}>
    <svg width={44 * scale} height={40 * scale} viewBox="0 0 22 20"><path d="M11 1 L21 19 L1 19 Z" fill="#fff" /><rect x="10" y="7" width="2" height="6" fill="#ef4444" /><rect x="10" y="14.5" width="2" height="2" fill="#ef4444" /></svg>
    STORAGE ALMOST FULL
    <div style={{ width: 120 * scale, height: 18 * scale, borderRadius: 9 * scale, background: "rgba(255,255,255,0.35)", overflow: "hidden" }}><div style={{ width: "96%", height: "100%", background: "#fff" }} /></div>
  </div>
);

export const DDThumbShorts: React.FC = () => (
  <Thumb cam={{ pos: [0.45, 1.75, 6.3], look: [0.2, 1.95, 0], fov: 62, roll: -0.03 }} byteX={0.35} folderAt={[-0.78, 0.95, 1.6]} folderScale={0.92}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,10,46,0.85) 0%, rgba(14,10,46,0.4) 27%, rgba(0,0,0,0) 40%)" }} />
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <NoahBadge scale={1.1} />
    </div>
    <div style={{ position: "absolute", top: 205, left: 50, right: 50, textAlign: "center", transform: "rotate(-3deg)" }}>
      <Headline size={160} lines={["DON'T", "DELETE", "THAT!"]} hiLine={2} />
    </div>
    <div style={{ position: "absolute", bottom: 210, left: 0, right: 0, display: "flex", justifyContent: "center", transform: "rotate(2deg)" }}>
      <WarningPill />
    </div>
  </Thumb>
);

export const DDThumbLandscape: React.FC = () => (
  <Thumb cam={{ pos: [0.2, 1.45, 6.3], look: [1.05, 1.35, 0], fov: 46, roll: -0.02 }} byteX={-0.85} folderAt={[-1.95, 1.05, 1.2]} folderScale={0.95}>
    <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(14,10,46,0.88) 0%, rgba(14,10,46,0.5) 42%, rgba(0,0,0,0) 62%)" }} />
    <div style={{ position: "absolute", top: 60, right: 60, width: 620, textAlign: "right", transform: "rotate(-2deg)" }}>
      <Headline size={118} lines={["DON'T", "DELETE", "THAT!"]} hiLine={2} />
    </div>
    <div style={{ position: "absolute", bottom: 44, left: 40 }}>
      <WarningPill scale={0.62} />
    </div>
    <div style={{ position: "absolute", bottom: 50, right: 60 }}>
      <NoahBadge scale={0.95} />
    </div>
  </Thumb>
);
