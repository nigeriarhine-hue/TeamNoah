import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, Stage } from "../scene/Stage";
import { EXPR, Expr } from "../byte/face";
import { POSES } from "../byte/poses";
import { ARM_REST, ArmPose, Pose } from "../byte/Byte";
import { Fonts } from "../components/Fonts";
import { Headline, NoahBadge } from "../Thumbnail";
import { CardboardBox3D, DollarCoin3D, Headphones3D, Mouse3D, PriceTag3D } from "./props";

// Dedicated thumbnail art for episode 3 (not a video frame).
const shocked: Expr = { ...EXPR.shocked, eyeScale: 1.34, pupilScale: 0.45, browY: 1.0, pupilX: 0.55, pupilY: 0.35, mouthOpen: 0.8, mouthW: 0.85 };
const arm = (p: Partial<ArmPose>): ArmPose => ({ ...ARM_REST, ...p });
const pose: Pose = {
  ...POSES.rest, yaw: 0.35, headYaw: 0.25, headPitch: -0.12, headRoll: -0.06, lean: -0.08,
  armL: arm({ raise: 1.0, spread: 0.8, twist: -0.3, elbow: 1.5, wristX: 0.73, curl: 0.05, thumb: 0.45 }),
  armR: arm({ raise: 0.6, spread: 0.9, elbow: 0.3, curl: 0.4 }), // resting on the box
};

const Thumb: React.FC<{ cam: Cam; byte: [number, number, number]; box: [number, number, number]; tag: [number, number, number]; children: React.ReactNode }> = ({ cam, byte, box, tag, children }) => (
  <AbsoluteFill style={{ background: "#0d0f1c" }}>
    <Fonts />
    <Stage cam={cam} pose={{ ...pose, x: byte[0], y: byte[1], z: byte[2] }} expr={shocked} bgBlur={1.5} screenMode="shop" screenP={1}
      fgExtras={<>
        <CardboardBox3D position={box} rotation={[0, 0.4, 0]} />
        <Headphones3D position={[box[0] - 0.2, box[1] + 0.68, box[2] + 0.12]} rotation={[0.35, 0.3, -0.35]} scale={1.05} />
        <Mouse3D position={[box[0] + 0.32, box[1] + 0.52, box[2] + 0.2]} rotation={[0.6, 0.4, 0.5]} scale={1.15} />
        <PriceTag3D position={tag} swing={0.18} scale={1.3} />
        <DollarCoin3D position={[tag[0] - 0.9, tag[1] - 0.2, tag[2] + 0.4]} spin={0.6} scale={0.9} />
        <DollarCoin3D position={[tag[0] + 0.75, tag[1] - 0.9, tag[2] + 0.3]} spin={-0.4} scale={0.8} />
      </>} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 200px rgba(10,6,40,0.6)" }} />
    {children}
  </AbsoluteFill>
);

export const RPThumbShorts: React.FC = () => (
  <Thumb cam={{ pos: [0.2, 1.9, 6.6], look: [0.2, 1.45, 0], fov: 62, roll: -0.02 }} byte={[-0.45, -0.55, 0.2]} box={[0.85, -1.15, 1.75]} tag={[1.25, 2.2, -1.3]}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,10,46,0.88) 0%, rgba(14,10,46,0.45) 26%, rgba(0,0,0,0) 38%)" }} />
    <div style={{ position: "absolute", top: 130, left: 70, right: 70, textAlign: "center", transform: "rotate(-3deg)" }}>
      <Headline size={112} lines={["I WAS ABOUT TO", "REPLACE", "MY PC!"]} hiLine={1} />
    </div>
    <div style={{ position: "absolute", bottom: 170, left: 70 }}>
      <NoahBadge scale={1.1} />
    </div>
  </Thumb>
);

export const RPThumbLandscape: React.FC = () => (
  <Thumb cam={{ pos: [0.1, 1.55, 6.8], look: [0.95, 1.2, 0], fov: 46, roll: -0.02 }} byte={[-0.75, -0.4, 0.3]} box={[-1.9, -0.95, 1.1]} tag={[1.35, 2.2, -1.4]}>
    <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(14,10,46,0.9) 0%, rgba(14,10,46,0.5) 42%, rgba(0,0,0,0) 62%)" }} />
    <div style={{ position: "absolute", top: 60, right: 50, width: 700, textAlign: "right", transform: "rotate(-2deg)" }}>
      <Headline size={90} lines={["I WAS ABOUT TO", "REPLACE", "MY PC!"]} hiLine={1} />
    </div>
    <div style={{ position: "absolute", bottom: 50, right: 60 }}>
      <NoahBadge scale={0.95} />
    </div>
  </Thumb>
);
