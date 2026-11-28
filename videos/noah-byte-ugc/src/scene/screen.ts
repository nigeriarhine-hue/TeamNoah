// 2D canvas drawings used as textures: the monitor screen and the generic app icons.
// No third-party logos or recognisable app branding anywhere.

export type ScreenMode = "off" | "boot" | "busy" | "noah" | "storage" | "explorer" | "shop";

const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  (c as any).roundRect(x, y, w, h, r);
};

export const SCREEN_W = 1280;
export const SCREEN_H = 760;

export const drawScreen = (
  cv: HTMLCanvasElement,
  mode: ScreenMode,
  p: number, // progress within the mode, 0..1
  t: number, // seconds (for spinners)
  img?: HTMLImageElement | null,
) => {
  const c = cv.getContext("2d")!;
  const W = SCREEN_W, H = SCREEN_H;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (mode === "off") {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0b0d18");
    g.addColorStop(1, "#141826");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    return;
  }
  if (mode === "boot") {
    c.fillStyle = "#06070d";
    c.fillRect(0, 0, W, H);
    // generic boot: soft glowing ring + spinner dots
    const a = Math.min(1, p * 3);
    c.globalAlpha = a;
    const cx = W / 2, cy = H / 2 - 20;
    const g = c.createRadialGradient(cx, cy, 10, cx, cy, 200);
    g.addColorStop(0, "rgba(120,140,255,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const ang = t * 5 + i * 0.5;
      c.fillStyle = `rgba(220,228,255,${0.25 + 0.12 * i})`;
      c.beginPath();
      c.arc(cx + Math.cos(ang) * 40, cy + 130 + Math.sin(ang) * 40, 7, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    return;
  }
  if (mode === "busy") {
    // generic wallpaper
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#1d6f8f");
    g.addColorStop(0.5, "#3b4bb3");
    g.addColorStop(1, "#6a3aa8");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.25;
    c.fillStyle = "#fff";
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(W * (0.2 + i * 0.35), H * (0.75 - i * 0.12), 420, 120, -0.3, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    // desktop icon grid
    const cols = ["#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#a855f7", "#14b8a6"];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = cols[i];
      rr(c, 34, 30 + i * 96, 62, 62, 14);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.75)";
      c.fillRect(30, 98 + i * 96, 70, 8);
    }
    // windows piling up as background apps start
    const n = Math.floor(p * 6.99);
    for (let i = 0; i < n; i++) {
      const x = 170 + i * 120, y = 70 + i * 62;
      c.fillStyle = "rgba(0,0,0,0.25)";
      rr(c, x + 10, y + 14, 560, 340, 18);
      c.fill();
      c.fillStyle = "#f3f4f8";
      rr(c, x, y, 560, 340, 18);
      c.fill();
      c.fillStyle = ["#dfe3f3", "#e6dff6", "#dff0ea"][i % 3];
      rr(c, x, y, 560, 44, 18);
      c.fill();
      c.fillStyle = "#c4c8d8";
      for (let k = 0; k < 5; k++) c.fillRect(x + 30, y + 80 + k * 44, 380 - k * 40, 18);
    }
    // busy spinner in the middle
    const cx = W / 2 + 160, cy = H / 2 + 60;
    c.lineWidth = 16;
    c.lineCap = "round";
    c.strokeStyle = "rgba(255,255,255,0.25)";
    c.beginPath();
    c.arc(cx, cy, 52, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "#ffffff";
    c.beginPath();
    c.arc(cx, cy, 52, t * 7, t * 7 + 1.7);
    c.stroke();
    // taskbar
    c.fillStyle = "rgba(15,18,35,0.82)";
    c.fillRect(0, H - 64, W, 64);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = i < 2 + n ? cols[i % 6] : "rgba(255,255,255,0.25)";
      rr(c, W / 2 - 270 + i * 60, H - 52, 40, 40, 10);
      c.fill();
    }
    return;
  }
  if (mode === "shop") {
    drawShop(c, p, t);
    return;
  }
  if (mode === "storage" || mode === "explorer") {
    drawStorageModes(c, mode, p, t);
    return;
  }
  // genuine Noah UI screenshot, letterboxed onto the monitor
  c.fillStyle = "#16181f";
  c.fillRect(0, 0, W, H);
  if (img && img.complete && img.naturalWidth) {
    const s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
};

export type IconKind = "gear" | "chat" | "cloud" | "note" | "pad" | "folder" | "bell" | "down";
export const ICON_KINDS: IconKind[] = ["chat", "cloud", "note", "pad", "gear", "bell", "down", "folder"];
const ICON_COLORS: Record<IconKind, [string, string]> = {
  chat: ["#5b8cff", "#3b5bdb"],
  cloud: ["#7dd3fc", "#0ea5e9"],
  note: ["#f472b6", "#db2777"],
  pad: ["#34d399", "#059669"],
  gear: ["#a1a1aa", "#52525b"],
  bell: ["#fbbf24", "#d97706"],
  down: ["#a78bfa", "#7c3aed"],
  folder: ["#fcd34d", "#f59e0b"],
};

export const drawIcon = (cv: HTMLCanvasElement, kind: IconKind) => {
  const c = cv.getContext("2d")!;
  const S = cv.width;
  c.clearRect(0, 0, S, S);
  c.fillStyle = "rgba(0,0,0,0.25)";
  rr(c, S * 0.08, S * 0.11, S * 0.84, S * 0.84, S * 0.22);
  c.fill();
  const [a, b] = ICON_COLORS[kind];
  const g = c.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  rr(c, S * 0.06, S * 0.06, S * 0.84, S * 0.84, S * 0.22);
  c.fill();
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  c.lineWidth = S * 0.07;
  c.lineCap = "round";
  c.lineJoin = "round";
  const cx = S * 0.48, cy = S * 0.48, u = S * 0.2;
  c.beginPath();
  switch (kind) {
    case "chat":
      rr(c, cx - u * 1.2, cy - u * 0.9, u * 2.4, u * 1.6, u * 0.4);
      c.fill();
      c.beginPath();
      c.moveTo(cx - u * 0.6, cy + u * 0.6);
      c.lineTo(cx - u * 0.9, cy + u * 1.2);
      c.lineTo(cx, cy + u * 0.6);
      c.fill();
      break;
    case "cloud":
      c.arc(cx - u * 0.55, cy + u * 0.2, u * 0.6, 0, Math.PI * 2);
      c.arc(cx + u * 0.1, cy - u * 0.2, u * 0.8, 0, Math.PI * 2);
      c.arc(cx + u * 0.75, cy + u * 0.25, u * 0.55, 0, Math.PI * 2);
      c.fill();
      c.fillRect(cx - u * 0.55, cy + u * 0.2, u * 1.3, u * 0.6);
      break;
    case "note":
      c.arc(cx - u * 0.5, cy + u * 0.8, u * 0.45, 0, Math.PI * 2);
      c.arc(cx + u * 0.75, cy + u * 0.55, u * 0.45, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(cx - u * 0.1, cy + u * 0.8);
      c.lineTo(cx - u * 0.1, cy - u * 1.0);
      c.lineTo(cx + u * 1.15, cy - u * 1.25);
      c.lineTo(cx + u * 1.15, cy + u * 0.55);
      c.stroke();
      break;
    case "pad":
      rr(c, cx - u * 1.3, cy - u * 0.6, u * 2.6, u * 1.3, u * 0.6);
      c.fill();
      c.fillStyle = b;
      c.fillRect(cx - u * 0.95, cy - u * 0.12, u * 0.6, u * 0.2);
      c.fillRect(cx - u * 0.75, cy - u * 0.32, u * 0.2, u * 0.6);
      c.beginPath();
      c.arc(cx + u * 0.6, cy - u * 0.15, u * 0.13, 0, Math.PI * 2);
      c.arc(cx + u * 0.9, cy + u * 0.15, u * 0.13, 0, Math.PI * 2);
      c.fill();
      break;
    case "gear":
      for (let i = 0; i < 8; i++) {
        const a2 = (i / 8) * Math.PI * 2;
        c.save();
        c.translate(cx, cy);
        c.rotate(a2);
        c.fillRect(-u * 0.22, -u * 1.25, u * 0.44, u * 0.5);
        c.restore();
      }
      c.beginPath();
      c.arc(cx, cy, u * 0.9, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = b;
      c.beginPath();
      c.arc(cx, cy, u * 0.38, 0, Math.PI * 2);
      c.fill();
      break;
    case "bell":
      c.moveTo(cx - u, cy + u * 0.6);
      c.quadraticCurveTo(cx - u * 0.9, cy - u * 1.1, cx, cy - u * 1.1);
      c.quadraticCurveTo(cx + u * 0.9, cy - u * 1.1, cx + u, cy + u * 0.6);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(cx, cy + u * 0.85, u * 0.28, 0, Math.PI * 2);
      c.fill();
      break;
    case "down":
      c.moveTo(cx, cy - u * 1.1);
      c.lineTo(cx, cy + u * 0.5);
      c.moveTo(cx - u * 0.7, cy - u * 0.1);
      c.lineTo(cx, cy + u * 0.6);
      c.lineTo(cx + u * 0.7, cy - u * 0.1);
      c.moveTo(cx - u, cy + u * 1.1);
      c.lineTo(cx + u, cy + u * 1.1);
      c.stroke();
      break;
    case "folder":
      rr(c, cx - u * 1.2, cy - u * 0.6, u * 2.4, u * 1.6, u * 0.25);
      c.fill();
      rr(c, cx - u * 1.2, cy - u * 0.95, u * 1.0, u * 0.6, u * 0.2);
      c.fill();
      break;
  }
  // notification badge: these apps all want attention
  c.fillStyle = "#ef4444";
  c.beginPath();
  c.arc(S * 0.84, S * 0.16, S * 0.13, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#fff";
  c.font = `800 ${S * 0.16}px sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("!", S * 0.84, S * 0.165);
};

// ---------------------------------------------------------------- episode 2 screens (generic, unbranded)
const wallpaper = (c: CanvasRenderingContext2D) => {
  const g = c.createLinearGradient(0, 0, SCREEN_W, SCREEN_H);
  g.addColorStop(0, "#2a6f97");
  g.addColorStop(0.55, "#3d4fb8");
  g.addColorStop(1, "#6a3aa8");
  c.fillStyle = g;
  c.fillRect(0, 0, SCREEN_W, SCREEN_H);
  c.globalAlpha = 0.22;
  c.fillStyle = "#fff";
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(SCREEN_W * (0.2 + i * 0.35), SCREEN_H * (0.75 - i * 0.12), 420, 120, -0.3, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
};

export const drawFolderGlyph = (c: CanvasRenderingContext2D, x: number, y: number, w: number, col = "#f7b733") => {
  const h = w * 0.74;
  c.fillStyle = "#d9921a";
  rr(c, x, y, w * 0.45, h * 0.3, w * 0.06);
  c.fill();
  c.fillStyle = col;
  rr(c, x, y + h * 0.14, w, h * 0.86, w * 0.08);
  c.fill();
};

const drawStorageModes = (c: CanvasRenderingContext2D, mode: "storage" | "explorer", p: number, t: number) => {
  const W = SCREEN_W, H = SCREEN_H;
  wallpaper(c);
  // file-manager window full of generic folders
  const wx = 90, wy = 50, ww = W - 180, wh = H - 150;
  c.fillStyle = "rgba(0,0,0,0.25)";
  rr(c, wx + 10, wy + 14, ww, wh, 22);
  c.fill();
  c.fillStyle = "#f5f6fb";
  rr(c, wx, wy, ww, wh, 22);
  c.fill();
  c.fillStyle = "#e3e6f3";
  rr(c, wx, wy, ww, 56, 22);
  c.fill();
  c.fillRect(wx, wy + 30, ww, 26);
  c.fillStyle = "#c9cde0";
  c.fillRect(wx + 24, wy + 74, 160, wh - 100);
  const labels = ["Stuff", "Misc", "New folder", "New folder (2)", "Old things", "Random", "Downloads", "Untitled", "IMPORTANT STUFF", "Things 2", "Folder", "Temp-ish"];
  c.font = "600 22px sans-serif";
  c.textAlign = "center";
  labels.forEach((lb, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const fx = wx + 240 + col * 220, fy = wy + 90 + row * 170;
    const gone = mode === "explorer" && i !== 8 && p * 12 > i ; // folders "fly out" of the window during the gag
    if (gone) return;
    drawFolderGlyph(c, fx, fy, 120, i === 8 ? "#ff5a5f" : "#f7b733");
    c.fillStyle = "#30344d";
    c.fillText(lb, fx + 60, fy + 128);
  });
  // storage bar at the bottom of the window
  const bx = wx + 240, by = wy + wh - 52, bw = ww - 300;
  c.fillStyle = "#dfe2ee";
  rr(c, bx, by, bw, 22, 11);
  c.fill();
  c.fillStyle = "#ef4444";
  rr(c, bx, by, bw * 0.97, 22, 11);
  c.fill();
  // taskbar
  c.fillStyle = "rgba(15,18,35,0.85)";
  c.fillRect(0, H - 64, W, 64);
  if (mode !== "storage") return;
  // generic "storage almost full" alert sliding in
  const k = Math.min(1, p * 2.2);
  const e = 1 - Math.pow(1 - k, 3);
  const ax = 40 - (1 - e) * 640, ay = 150;
  const pulse = 0.5 + 0.5 * Math.sin(t * 10);
  // whole-screen red pulse so the alert reads even when the screen is partly hidden
  c.strokeStyle = `rgba(239,68,68,${(0.45 + 0.5 * pulse) * e})`;
  c.lineWidth = 26;
  c.strokeRect(13, 13, W - 26, H - 26);
  c.fillStyle = "rgba(0,0,0,0.35)";
  rr(c, ax + 8, ay + 12, 520, 220, 24);
  c.fill();
  c.fillStyle = "#ffffff";
  rr(c, ax, ay, 520, 220, 24);
  c.fill();
  c.strokeStyle = `rgba(239,68,68,${0.55 + 0.45 * pulse})`;
  c.lineWidth = 8;
  rr(c, ax, ay, 520, 220, 24);
  c.stroke();
  // warning triangle
  c.fillStyle = "#ef4444";
  c.beginPath();
  c.moveTo(ax + 70, ay + 40);
  c.lineTo(ax + 122, ay + 128);
  c.lineTo(ax + 18, ay + 128);
  c.closePath();
  c.fill();
  c.fillStyle = "#fff";
  c.fillRect(ax + 65, ay + 70, 10, 32);
  c.fillRect(ax + 65, ay + 108, 10, 10);
  c.textAlign = "left";
  c.fillStyle = "#14163d";
  c.font = "800 40px sans-serif";
  c.fillText("Storage almost full", ax + 145, ay + 82);
  c.font = "500 26px sans-serif";
  c.fillStyle = "#5a5f78";
  c.fillText("Your drive is running out of space.", ax + 145, ay + 122);
  c.fillStyle = "#eceef6";
  rr(c, ax + 40, ay + 160, 440, 26, 13);
  c.fill();
  c.fillStyle = "#ef4444";
  rr(c, ax + 40, ay + 160, 440 * 0.97, 26, 13);
  c.fill();
};

// ---------------------------------------------------------------- episode 3: generic, unbranded shopping page
// The price is deliberately "$$$$" - clearly illustrative, not a real product or retailer price.
export const drawShop = (c: CanvasRenderingContext2D, p: number, t: number) => {
  const W = SCREEN_W, H = SCREEN_H;
  c.fillStyle = "#f4f5fa";
  c.fillRect(0, 0, W, H);
  // header bar (no store name, no logo)
  c.fillStyle = "#1f2440";
  c.fillRect(0, 0, W, 78);
  c.fillStyle = "#3a4170";
  rr(c, 200, 20, 640, 38, 19);
  c.fill();
  c.fillStyle = "#9aa3c7";
  c.font = "500 22px sans-serif";
  c.textAlign = "left";
  c.fillText("new computer", 230, 47);
  c.fillStyle = "#fff";
  rr(c, W - 150, 22, 100, 36, 10);
  c.fill();
  // product image: generic tower + monitor illustration
  c.fillStyle = "#ffffff";
  rr(c, 60, 110, 560, 560, 26);
  c.fill();
  const g = c.createLinearGradient(120, 180, 520, 560);
  g.addColorStop(0, "#2b2f45");
  g.addColorStop(1, "#11131f");
  c.fillStyle = g;
  rr(c, 110, 210, 300, 210, 14);
  c.fill();
  const sg = c.createLinearGradient(120, 220, 400, 410);
  sg.addColorStop(0, "#5b8cff");
  sg.addColorStop(1, "#a855f7");
  c.fillStyle = sg;
  rr(c, 124, 224, 272, 182, 8);
  c.fill();
  c.fillStyle = "#2b2f45";
  c.fillRect(245, 420, 30, 60);
  rr(c, 195, 476, 130, 16, 8);
  c.fill();
  c.fillStyle = g;
  rr(c, 440, 190, 130, 330, 16);
  c.fill();
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ["#22d3ee", "#a855f7", "#f472b6"][i];
    c.beginPath();
    c.arc(505, 250 + i * 70, 22, 0, Math.PI * 2);
    c.fill();
  }
  // product details
  c.fillStyle = "#14163d";
  c.font = "800 52px sans-serif";
  c.fillText("Brand-New PC", 670, 170);
  c.fillStyle = "#f59e0b";
  c.font = "700 34px sans-serif";
  c.fillText("★★★★★", 670, 225);
  c.fillStyle = "#6b7090";
  c.font = "500 26px sans-serif";
  ["So fast. So shiny.", "Your old one could never.", "(Probably.)"].forEach((l, i) => c.fillText(l, 670, 285 + i * 40));
  // price - revealed with a bounce, flashing red
  const k = Math.min(1, Math.max(0, p));
  if (k > 0) {
    const e = 1 + Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.35;
    c.save();
    c.translate(800, 470);
    c.scale(e * Math.min(1, k * 2), e * Math.min(1, k * 2));
    c.fillStyle = Math.sin(t * 14) > 0 ? "#ef4444" : "#dc2626";
    rr(c, -140, -60, 400, 120, 22);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "900 96px sans-serif";
    c.textAlign = "center";
    c.fillText("$$$$", 60, 34);
    c.restore();
  }
  c.textAlign = "left";
  c.fillStyle = "#14163d";
  rr(c, 670, 580, 420, 74, 37);
  c.fill();
  c.fillStyle = "#fff";
  c.font = "800 32px sans-serif";
  c.fillText("Add to cart", 790, 628);
};
