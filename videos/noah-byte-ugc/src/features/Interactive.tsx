import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { clamp01, easeOut } from "../anim";
import { SANS } from "../components/Fonts";

// Interactive overlays for the feature quiz episode (all Remotion typography).
const INK = "#14163d";
const VIOLET = "#8B5CF6";
const GREEN = "#10B981";
const RED = "#ef4444";
const AMBER = "#FFB547";

// ------------------------------------------------------------------ quiz card
export const QuizCard: React.FC<{ f: number; from: number; to: number; countdownAt?: number; revealAt?: number; compact?: boolean }> = ({ f, from, to, countdownAt, revealAt, compact }) => {
  const { fps } = useVideoConfig();
  if (f < from || f >= to) return null;
  const s = spring({ frame: f - from, fps, config: { damping: 12, stiffness: 170 } });
  const out = interpolate(f, [to - 6, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const revealed = revealAt !== undefined && f >= revealAt;
  const rv = revealAt !== undefined ? easeOut(clamp01((f - revealAt) / 8)) : 0;
  const cd = countdownAt !== undefined && !revealed ? Math.floor((f - countdownAt) / 13) : -1; // 3,2,1 at the ticks
  const showCount = cd >= 0 && cd < 3;
  const scale = compact ? 0.86 : 1;
  const Btn: React.FC<{ label: string; good: boolean }> = ({ label, good }) => {
    const on = revealed && good;
    const off = revealed && !good;
    return (
      <div style={{
        flex: 1, height: 116, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center", gap: 16,
        fontFamily: SANS, fontWeight: 900, fontSize: 60, letterSpacing: 1,
        background: on ? GREEN : "#ffffff", color: on ? "#fff" : off ? "rgba(20,22,61,0.3)" : INK,
        boxShadow: on ? `0 10px 0 #047857, 0 0 ${40 * rv}px ${GREEN}` : `inset 0 0 0 5px ${good ? "rgba(16,185,129,0.5)" : "rgba(239,68,68,0.45)"}, 0 8px 0 rgba(20,22,61,0.12)`,
        transform: on ? `scale(${1 + 0.08 * Math.sin(rv * Math.PI)})` : undefined,
      }}>
        {on && <span style={{ fontSize: 58 }}>✓</span>}
        {off && <span style={{ color: RED, fontSize: 58 }}>✕</span>}
        {label}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: compact ? 140 : 170, opacity: out, transform: `translateY(${(1 - s) * -80}px) scale(${(0.85 + 0.15 * s) * scale})`, transformOrigin: "50% 0%" }}>
      <div style={{ background: "rgba(255,255,255,0.96)", borderRadius: 44, padding: "34px 40px 36px", boxShadow: "0 18px 0 rgba(20,22,61,0.9), 0 30px 70px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: "#fff", background: VIOLET, padding: "8px 22px", borderRadius: 999 }}>{revealed ? "ANSWER" : "QUICK QUIZ"}</span>
          <div style={{ width: 86, height: 86, borderRadius: 86, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 50, color: showCount ? "#fff" : VIOLET, background: showCount ? AMBER : "rgba(139,92,246,0.12)" }}>
            {revealed ? "✓" : showCount ? 3 - cd : "?"}
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 850, fontSize: 56, lineHeight: 1.12, color: INK, letterSpacing: -1, marginBottom: 28 }}>
          Does Noah change things on your PC <span style={{ color: VIOLET }}>without asking?</span>
        </div>
        <div style={{ display: "flex", gap: 26 }}>
          <Btn label="YES" good={false} />
          <Btn label="NO" good />
        </div>
        <div style={{ marginTop: 24, textAlign: "center", fontFamily: SANS, fontWeight: 750, fontSize: 34, color: revealed ? GREEN : "#5a5f78" }}>
          {revealed ? "Noah asks for your OK first." : "💬 Comment YES or NO"}
        </div>
      </div>
      {revealed && <Confetti t={(f - revealAt!) / 30} />}
    </div>
  );
};

const Confetti: React.FC<{ t: number }> = ({ t }) => {
  if (t > 1.6) return null;
  const cols = [VIOLET, AMBER, GREEN, "#60a5fa", "#f472b6"];
  return (
    <>
      {Array.from({ length: 34 }).map((_, i) => {
        const a = (i / 34) * Math.PI * 2 + (i % 3) * 0.2;
        const v = 520 + (i % 5) * 120;
        const x = 480 + Math.cos(a) * v * t;
        const y = 520 + Math.sin(a) * v * t * 0.8 + 900 * t * t;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, borderRadius: 4, background: cols[i % 5], transform: `rotate(${i * 47 + t * 720}deg)`, opacity: 1 - t / 1.6 }} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ numbered feature title + progress tracker
export const FEATURES = ["DESCRIBE IT", "SEE ITS WORK", "PLAIN-ENGLISH ANSWERS", "YOUR PLAN, YOUR WAY", "IT REPORTS BACK"];

export const FeatureTitle: React.FC<{ f: number; n: number; from: number; to: number; sub?: string }> = ({ f, n, from, to, sub }) => {
  const { fps } = useVideoConfig();
  if (f < from || f >= to) return null;
  const s = spring({ frame: f - from, fps, config: { damping: 12, stiffness: 190, mass: 0.6 } });
  const out = interpolate(f, [to - 5, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 140, opacity: out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, transform: `translateX(${(1 - s) * -60}px)` }}>
        <div style={{ width: 108, height: 108, borderRadius: 108, background: VIOLET, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 66, boxShadow: "0 8px 0 #5b3fd6", transform: `scale(${0.5 + 0.5 * s}) rotate(${(1 - s) * -90}deg)` }}>{n}</div>
        <div style={{ background: "#fff", borderRadius: 26, padding: "14px 28px 16px", boxShadow: "0 10px 0 rgba(20,22,61,0.9), 0 20px 50px rgba(0,0,0,0.25)", fontFamily: SANS, fontWeight: 900, fontSize: 54, color: INK, letterSpacing: -1, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: "0% 50%" }}>
          {FEATURES[n - 1]}
          {sub && <div style={{ fontWeight: 650, fontSize: 28, color: "#5a5f78", letterSpacing: 0, marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
      <Progress n={n} />
    </div>
  );
};

export const Progress: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ display: "flex", gap: 10, marginTop: 18, marginLeft: 2 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} style={{ width: i === n ? 70 : 34, height: 14, borderRadius: 7, background: i < n ? "rgba(139,92,246,0.55)" : i === n ? VIOLET : "rgba(20,22,61,0.15)" }} />
    ))}
  </div>
);

// ------------------------------------------------------------------ "which would you use first?" comment card
export const CommentCard: React.FC<{ f: number; from: number; to: number; pickAt?: number }> = ({ f, from, to, pickAt }) => {
  const { fps } = useVideoConfig();
  if (f < from || f >= to) return null;
  const s = spring({ frame: f - from, fps, config: { damping: 13, stiffness: 170 } });
  const out = interpolate(f, [to - 6, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 150, opacity: out, transform: `translateY(${(1 - s) * -60}px) scale(${0.88 + 0.12 * s})`, transformOrigin: "50% 0%" }}>
      <div style={{ background: "rgba(255,255,255,0.96)", borderRadius: 40, padding: "28px 34px 30px", boxShadow: "0 14px 0 rgba(20,22,61,0.9), 0 26px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: INK, letterSpacing: -1, marginBottom: 18 }}>💬 Which would you use first?</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {FEATURES.map((t, i) => {
            const a = easeOut(clamp01((f - from - 6 - i * 3) / 8));
            const pulse = pickAt !== undefined && f >= pickAt ? 1 + 0.04 * Math.sin((f - pickAt) / 4 + i) : 1;
            return (
              <div key={t} style={{ opacity: a, transform: `translateY(${(1 - a) * 16}px) scale(${pulse})`, display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 999, background: "rgba(139,92,246,0.1)", boxShadow: "inset 0 0 0 2px rgba(139,92,246,0.35)", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#4c35c9" }}>
                <span style={{ width: 38, height: 38, borderRadius: 38, background: VIOLET, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{i + 1}</span>
                {t}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
