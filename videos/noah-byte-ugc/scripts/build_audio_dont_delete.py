"""
Audio + timeline for Byte episode 2: "DON'T DELETE THAT!" (23 s).
  - places Byte's lines to the storyboard (a wordless comedy beat sits between lines 1 and 2)
  - writes src/data/timeline-dont-delete.json (scenes, word timings, lip-sync envelope, cues)
  - synthesizes an original upbeat bed that STOPS on the freeze-frame gag, plus all SFX
  - mixes voice / music (ducked) / sfx -> public/audio/dont-delete/mix.wav (+ stems)
Run: ~/.venv-tts/bin/python scripts/build_audio_dont_delete.py && ./scripts/normalize_audio.sh public/audio/dont-delete/mix.wav
"""
import json, os
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = f"{ROOT}/audio-src/dont-delete"
OUT_AUDIO = f"{ROOT}/public/audio/dont-delete"
OUT_DATA = f"{ROOT}/src/data"
os.makedirs(OUT_AUDIO, exist_ok=True)

SR, FPS = 48000, 30
TOTAL = 23.0
N_FRAMES = int(TOTAL * FPS)
N = int(TOTAL * SR)
rng = np.random.default_rng(11)

# where each line starts (seconds) -- storyboard driven
LINE_START = {1: 0.22, 2: 6.25, 3: 7.80, 4: 12.55, 5: 16.95}
# scene boundaries (seconds)
SCENES = [(1, 0.0, 4.25), (2, 4.25, 7.65), (3, 7.65, 12.40), (4, 12.40, 16.80), (5, 16.80, TOTAL)]
GAG = {"grab1": 4.45, "toBin": 4.95, "grab2": 5.45, "notice": 5.62, "freezeEnd": 6.15}

meta = json.load(open(f"{VOICE_DIR}/lines.json"))
lines, voice = [], np.zeros(N, np.float32)
for L in meta:
    a, sr = sf.read(f"{VOICE_DIR}/line{L['line']}.wav", dtype="float32")
    a = resample_poly(a if a.ndim == 1 else a.mean(1), SR, sr).astype(np.float32)
    t = LINE_START[L["line"]]
    s = int(t * SR)
    voice[s:s + len(a)] += a[: N - s]
    lines.append({"line": L["line"], "text": L["text"], "start": t, "end": t + len(a) / SR,
                  "words": [{"w": w["w"], "s": t + w["s"], "e": t + w["e"]} for w in L["words"]]})
for a, b in zip(lines, lines[1:]):
    assert a["end"] < b["start"], ("overlap", a["line"], b["line"])
assert lines[-1]["end"] < TOTAL - 1.2, "end card needs reading time"
voice = sosfilt(butter(2, 80, "hp", fs=SR, output="sos"), voice).astype(np.float32)
voice *= 0.70 / (np.abs(voice).max() + 1e-9)

# lip-sync envelope
hop = SR // FPS
env = np.array([np.sqrt(np.mean(voice[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(N_FRAMES)])
env = np.clip(env / np.percentile(env[env > 0.01], 90), 0, 1.2)
env[env < 0.08] = 0
sm = np.zeros_like(env)
for i in range(N_FRAMES):
    p = sm[i - 1] if i else 0
    sm[i] = p + (env[i] - p) * (0.75 if env[i] > p else 0.45)

# ---------------------------------------------------------------- synth helpers
def tt(d): return np.arange(int(d * SR)) / SR
def place(buf, sig, at, gain=1.0):
    s = int(at * SR)
    if 0 <= s < len(buf):
        e = min(len(buf), s + len(sig)); buf[s:e] += sig[: e - s] * gain
def hp(x, f): return sosfilt(butter(2, f, "hp", fs=SR, output="sos"), x).astype(np.float32)
def lp(x, f): return sosfilt(butter(2, f, "lp", fs=SR, output="sos"), x).astype(np.float32)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bp", fs=SR, output="sos"), x).astype(np.float32)
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def env_ad(n, a=0.004, rel=0.05):
    e = np.ones(n, np.float32); A = max(1, int(a * SR)); R = int(rel * SR)
    e[:A] = np.linspace(0, 1, A)
    if n > R: e[-R:] *= np.linspace(1, 0, R)
    return e
def pluck(f, d, bright=1.0):
    x = tt(d)
    s = np.sin(2*np.pi*f*x) + .35*bright*np.sin(4*np.pi*f*x) + .12*bright*np.sin(6*np.pi*f*x)
    return (s * np.exp(-x * 7) * env_ad(len(x))).astype(np.float32)
def kick():
    x = tt(0.3); f = 48 + 90 * np.exp(-x * 28)
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x * 9)).astype(np.float32)
def clap():
    x = tt(0.2); return bp(rng.standard_normal(len(x)).astype(np.float32), 900, 4500) * np.exp(-x*22).astype(np.float32)
def hat(o=False):
    x = tt(0.25 if o else 0.1); return hp(rng.standard_normal(len(x)).astype(np.float32), 7000) * np.exp(-x*(14 if o else 45)).astype(np.float32)

# ---------------------------------------------------------------- music: G major bounce, stops for the freeze gag
BPM, beat = 118, 60 / 118
bar = 4 * beat
prog = [[55, 59, 62, 66], [52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 62]]  # Gmaj7 Em7 Cmaj7 D
roots = [43, 40, 36, 38]
music = np.zeros(N, np.float32)
STOP_A, STOP_B = GAG["notice"], SCENES[2][1] + 0.05   # silence from the freeze until scene 3
END_AT = TOTAL - 1.6
def allowed(t): return not (STOP_A - 0.02 <= t < STOP_B) and t < END_AT
for b in range(int(TOTAL / bar) + 2):
    t0, ch = b * bar, prog[b % 4]
    for off in (0, 1.5, 2.5, 3.5):
        t = t0 + off * beat
        if allowed(t):
            for n in ch: place(music, pluck(midi(n + 12), .3, .8), t, .05 if off else .065)
    for off, d in ((0, .9), (1.75, .25), (2, .9), (3.5, .4)):
        t = t0 + off * beat
        if allowed(t):
            x = tt(d * beat); f = midi(roots[b % 4] + (12 if off == 3.5 else 0))
            s = (np.sin(2*np.pi*f*x) + .25*np.sin(4*np.pi*f*x)) * env_ad(len(x), .006, .05) * (0.55 + 0.45*np.exp(-x*6))
            place(music, s.astype(np.float32), t, .2)
    for off in (0, 2, 2.75):
        if allowed(t0 + off*beat): place(music, kick(), t0 + off*beat, .4)
    for off in (1, 3):
        if allowed(t0 + off*beat): place(music, clap(), t0 + off*beat, .15)
    for i8 in range(8):
        t = t0 + i8*beat/2 + (.035 if i8 % 2 else 0)
        if allowed(t): place(music, hat(i8 == 7), t, .05 if i8 % 2 else .065)
# frantic little run during the folder grabbing
for i, n in enumerate([79, 81, 83, 86, 88, 86, 83, 81, 79, 83, 86, 91]):
    t = GAG["grab1"] - 0.15 + i * 0.09
    if t < STOP_A: place(music, pluck(midi(n), .12, .5), t, .05)
# resolving end chord
for n in [55, 59, 62, 66, 71]:
    x = tt(1.6); place(music, (np.sin(2*np.pi*midi(n+12)*x)*np.exp(-x*2)).astype(np.float32), END_AT, .06)
place(music, kick(), END_AT, .35)
# hard stop at the freeze (no click): tiny fade
fa = int(STOP_A * SR); music[fa - 240:fa] *= np.linspace(1, 0, 240); music[fa:int(STOP_B * SR)] = 0
music[:int(.25*SR)] *= np.linspace(.3, 1, int(.25*SR))
fo = int(.35*SR); music[-fo:] *= np.linspace(1, 0, fo)
music = lp(music, 9000)
# duck under dialogue
venv = np.convolve(np.abs(voice), np.ones(int(.08*SR)) / int(.08*SR), mode="same")
tgt = np.where(venv > .01, .42, 1.).astype(np.float32)
g, duck = 1., np.zeros(N, np.float32)
for i in range(0, N, 64):
    c = (1 - np.exp(-64 / (.03*SR))) if tgt[i] < g else (1 - np.exp(-64 / (.25*SR)))
    g += (tgt[i] - g) * c; duck[i:i+64] = g
music *= duck

# ---------------------------------------------------------------- sfx (all synthesized here)
def whoosh(d=.3, up=True):
    x = tt(d); n = rng.standard_normal(len(x)).astype(np.float32); out = np.zeros_like(n)
    for i in range(0, len(n), 256):
        p = i / len(n); fc = 400 + 3000 * (p if up else 1 - p)
        out[i:i+256] = bp(n[i:i+768], fc*.6, min(fc*1.6, 20000))[:len(n[i:i+256])]
    return (out * np.sin(np.pi*np.linspace(0, 1, len(x)))**1.5).astype(np.float32)
def ding(f=1318.5, d=.5):
    x = tt(d); s = np.sin(2*np.pi*f*x) + .4*np.sin(4*np.pi*f*x) + .2*np.sin(2*np.pi*3.01*f*x)
    return (s * np.exp(-x*7) * env_ad(len(x), .002, .02)).astype(np.float32)
def notification():  # generic two-tone alert
    out = np.zeros(int(.6*SR), np.float32)
    place(out, ding(midi(84), .3), 0, .8); place(out, ding(midi(79), .45), .12, .8)
    return out
def slide_whistle(f0=500, f1=1500, d=.38):  # comedic panic
    x = tt(d); f = f0 + (f1 - f0) * (x/d)**1.3; f *= 1 + .02*np.sin(2*np.pi*11*x)
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*x/d)**.6).astype(np.float32)
def boing(f0=240):
    x = tt(.42); f = f0*(1 + .5*np.sin(2*np.pi*9*x)*np.exp(-x*5))*(1 + .6*np.exp(-x*10))
    return (np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x*6)).astype(np.float32)
def record_scratch():
    d = .55; x = tt(d); n = rng.standard_normal(len(x)).astype(np.float32)
    # back-and-forth "wikka" pitch motion of a dragged record
    rate = 1 + .9*np.sin(2*np.pi*(3 + 6*x/d)*x) * np.exp(-x*1.5)
    out = np.zeros_like(n)
    for i in range(0, len(n), 192):
        fc = 600 + 2400*abs(rate[i]); out[i:i+192] = bp(n[i:i+576], fc*.5, fc*1.8)[:len(n[i:i+192])]
    tone = np.sin(2*np.pi*np.cumsum(180*rate)/SR) * .35
    e = np.exp(-x*2.2) * env_ad(len(x), .003, .06)
    return ((out*1.4 + tone) * e).astype(np.float32)
def pop(f=900):
    x = tt(.09); f_ = f*(1 + .8*np.exp(-x*60)); return (np.sin(2*np.pi*np.cumsum(f_)/SR)*np.exp(-x*45)).astype(np.float32)
def tick():
    x = tt(.05); return (np.sin(2*np.pi*2400*x)*np.exp(-x*120)).astype(np.float32)
def click():
    x = tt(.03); return hp(rng.standard_normal(len(x)).astype(np.float32), 2500)*np.exp(-x*220).astype(np.float32)
def sparkle():
    out = np.zeros(int(.7*SR), np.float32)
    for i, n in enumerate([86, 90, 93, 98, 102]): place(out, ding(midi(n), .4), i*.05, .5)
    return out
def thud():
    x = tt(.2); return (np.sin(2*np.pi*np.cumsum(110*np.exp(-x*8)+50)/SR)*np.exp(-x*18)).astype(np.float32)

sfx, cues = np.zeros(N, np.float32), []
def cue(name, at, sig, gain):
    place(sfx, sig, at, gain); cues.append({"name": name, "t": round(at, 3), "frame": int(round(at*FPS))})
def wt(line, word, which="s"):
    for w in lines[line-1]["words"]:
        if w["w"].lower().strip(".,?!").startswith(word): return w[which]
    raise KeyError(word)

sc = {i: (a, b) for i, a, b in SCENES}
cue("warning-notify", wt(1, "storage") - .15, notification(), .16)
cue("panic-whistle", wt(1, "delete") - .05, slide_whistle(), .07)
cue("panic-boing", wt(1, "everything") + .05, boing(260), .12)
cue("whoosh-to-folders", sc[2][0] - .08, whoosh(.28), .16)
for i, k in enumerate(["grab1", "toBin", "grab2"]):
    cue(f"grab-whoosh-{i}", GAG[k] - .05, whoosh(.18, up=i % 2 == 0), .14)
    cue(f"grab-pop-{i}", GAG[k] + .08, pop(700 + 150*i), .09)
cue("record-scratch", GAG["notice"] + .02, record_scratch(), .30)
cue("freeze-thud", GAG["notice"] + .04, thud(), .25)
cue("folder-down", sc[3][0] + .15, thud(), .10)
for i in range(6):
    cue(f"organize-tick-{i}", wt(3, "figure") + .1 + i*.07, tick(), .05)
cue("check-first-ding", wt(3, "space") - .05, ding(midi(81), .45), .08)
cue("whoosh-to-noah", sc[4][0] - .1, whoosh(.32), .18)
for i, k in enumerate([.9, 1.35, 1.8]):
    cue(f"ui-tick-{i}", sc[4][0] + k, tick(), .06)
cue("ui-highlight", wt(4, "recommends") - .1, pop(1100), .07)
cue("whoosh-to-selfie", sc[5][0] - .1, whoosh(.3, up=False), .15)
cue("approve-click", wt(5, "approve") + .05, click(), .3)
cue("thumbs-sparkle", wt(5, "check") - .1, sparkle(), .11)
cue("end-chime", END_AT, sparkle(), .09)

mix = voice + music*.85 + sfx
pk = np.abs(mix).max(); mix = mix*(.89/pk) if pk > .89 else mix
st = lambda x: np.stack([x, x], 1)
for name, sig in [("mix", mix), ("stem-voice", voice), ("stem-music", music*.85), ("stem-sfx", sfx)]:
    sf.write(f"{OUT_AUDIO}/{name}.wav", st(sig), SR, subtype="PCM_16")

json.dump({
    "fps": FPS, "durationInFrames": N_FRAMES, "seconds": TOTAL,
    "scenes": [{"id": i, "from": int(round(a*FPS)), "to": int(round(b*FPS))} for i, a, b in SCENES],
    "lines": lines, "mouth": [round(float(x), 3) for x in sm], "cues": cues,
    "gag": {k: int(round(v*FPS)) for k, v in GAG.items()},
}, open(f"{OUT_DATA}/timeline-dont-delete.json", "w"))
print("frames", N_FRAMES)
for L in lines: print("line", L["line"], round(L["start"], 2), round(L["end"], 2), " ".join(f"{w['w']}@{round(w['s']*FPS)}" for w in L["words"]))
print([(c["name"], c["frame"]) for c in cues])
