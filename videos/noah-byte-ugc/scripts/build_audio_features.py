"""
Audio + timeline for Byte episode 4: "5 THINGS NOAH DOES" quiz/feature explainer (~31.5 s).
Same pipeline as episodes 2-3 (derived from build_audio_replace_pc.py, which stays untouched).
Run: ~/.venv-tts/bin/python scripts/build_audio_features.py && ./scripts/normalize_audio.sh public/audio/features/mix.wav
"""
import json, os
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = f"{ROOT}/audio-src/features"
OUT_AUDIO = f"{ROOT}/public/audio/features"
OUT_DATA = f"{ROOT}/src/data"
os.makedirs(OUT_AUDIO, exist_ok=True)

SR, FPS = 48000, 30
TOTAL = 31.5
N_FRAMES = int(round(TOTAL * FPS))
N = int(TOTAL * SR)
rng = np.random.default_rng(31)

LINE_START = {1: 0.35, 2: 6.55, 3: 9.45, 4: 12.35, 5: 14.95, 6: 18.65, 7: 22.95, 8: 25.25}
SCENES = [(1, 0.0, 6.3), (2, 6.3, 18.45), (3, 18.45, 22.8), (4, 22.8, 25.0), (5, 25.0, TOTAL)]
BEATS = {"quizIn": 0.05, "countdown": 4.55, "pause": 99.0}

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
    assert a["end"] + 0.2 < b["start"], ("overlap", a["line"], b["line"])
assert lines[-1]["end"] < TOTAL - 1.4, "end card needs reading time"
voice = sosfilt(butter(2, 80, "hp", fs=SR, output="sos"), voice).astype(np.float32)
voice *= 0.70 / (np.abs(voice).max() + 1e-9)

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


# ---------------------------------------------------------------- music: D major, playful; drops out for the comedic pause
BPM, beat = 118, 60 / 118
bar = 4 * beat
prog = [[57, 61, 64, 68], [54, 57, 61, 64], [50, 54, 57, 61], [52, 56, 59, 64]]  # Amaj7 F#m7 Dmaj7 E
roots = [45, 42, 38, 40]
music = np.zeros(N, np.float32)
STOP_A, STOP_B = 99.0, 99.0  # no drop-out in this episode
END_AT = TOTAL - 1.7
def allowed(t): return not (STOP_A - 0.02 <= t < STOP_B) and t < END_AT
for b in range(int(TOTAL / bar) + 2):
    t0, ch = b * bar, prog[b % 4]
    soft = 1.0
    for off in (0, 1.5, 2.5, 3.5):
        t = t0 + off * beat
        if allowed(t):
            for n in ch: place(music, pluck(midi(n + 12), .3, .8), t, (.05 if off else .065) * soft)
    for off, d in ((0, .9), (1.75, .25), (2, .9), (3.5, .4)):
        t = t0 + off * beat
        if allowed(t):
            x = tt(d * beat); f = midi(roots[b % 4] + (12 if off == 3.5 else 0))
            s = (np.sin(2*np.pi*f*x) + .25*np.sin(4*np.pi*f*x)) * env_ad(len(x), .006, .05) * (0.55 + 0.45*np.exp(-x*6))
            place(music, s.astype(np.float32), t, .2 * soft)
    for off in (0, 2, 2.75):
        if allowed(t0 + off*beat): place(music, kick(), t0 + off*beat, .4 * soft)
    for off in (1, 3):
        if allowed(t0 + off*beat): place(music, clap(), t0 + off*beat, .15 * soft)
    for i8 in range(8):
        t = t0 + i8*beat/2 + (.035 if i8 % 2 else 0)
        if allowed(t): place(music, hat(i8 == 7), t, (.05 if i8 % 2 else .065) * soft)
for n in [57, 61, 64, 68, 73]:
    x = tt(1.7); place(music, (np.sin(2*np.pi*midi(n+12)*x)*np.exp(-x*2)).astype(np.float32), END_AT, .06)
place(music, kick(), END_AT, .35)
music[:int(.25*SR)] *= np.linspace(.3, 1, int(.25*SR))
fo = int(.35*SR); music[-fo:] *= np.linspace(1, 0, fo)
music = lp(music, 9000)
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


def cardboard(d=.32):  # box rustle + hollow thump
    x = tt(d); n = rng.standard_normal(len(x)).astype(np.float32)
    rustle = bp(n, 300, 2500) * np.exp(-x*9).astype(np.float32) * (0.6 + 0.4*np.sin(2*np.pi*23*x))
    thump = np.sin(2*np.pi*np.cumsum(95*np.exp(-x*6)+45)/SR) * np.exp(-x*14)
    return (rustle*.8 + thump).astype(np.float32)
def clunk():
    x = tt(.16); return (bp(rng.standard_normal(len(x)).astype(np.float32), 500, 1800)*np.exp(-x*30) + np.sin(2*np.pi*180*x)*np.exp(-x*25)*.6).astype(np.float32)
def ka_ching():
    out = np.zeros(int(.9*SR), np.float32)
    place(out, click(), 0, 1.2); place(out, clunk(), .02, .6)
    for i, n in enumerate([96, 100, 103, 96, 100]): place(out, ding(midi(n), .45), .09 + i*.035, .45)
    return out
def shock_sting():  # "dun-dun-DUNNN"
    out = np.zeros(int(1.3*SR), np.float32)
    for i, (n, d) in enumerate([(45, .16), (44, .16), (40, .9)]):
        x = tt(d); f = midi(n)
        saw = sum(np.sin(2*np.pi*k*f*x)/k for k in range(1, 9))
        e = env_ad(len(x), .01, .08) * (np.exp(-x*1.2) if i == 2 else 1)
        place(out, lp((saw*e).astype(np.float32), 1800), i*.2, .5)
    return out
def bulb_ping():
    out = np.zeros(int(.8*SR), np.float32)
    place(out, ding(midi(88), .6), 0, .8); place(out, ding(midi(95), .5), .06, .5); place(out, ding(midi(100), .4), .12, .35)
    return out

sfx, cues = np.zeros(N, np.float32), []
def cue(name, at, sig, gain):
    place(sfx, sig, at, gain); cues.append({"name": name, "t": round(at, 3), "frame": int(round(at*FPS))})
def wt(line, word, which="s"):
    for w in lines[line-1]["words"]:
        if w["w"].lower().strip(".,?!").startswith(word): return w[which]
    raise KeyError(word)

sc = {i: (a, b) for i, a, b in SCENES}
def gameshow():  # bright quiz sting
    out = np.zeros(int(1.0*SR), np.float32)
    for i, n in enumerate([76, 81, 85, 88]): place(out, ding(midi(n), .5), i*.07, .5)
    return out
def correct():
    out = np.zeros(int(.9*SR), np.float32)
    place(out, ding(midi(84), .5), 0, .6); place(out, ding(midi(91), .6), .11, .6)
    return out
def confetti():
    out = np.zeros(int(.7*SR), np.float32)
    for i in range(14): place(out, pop(900 + 120*(i % 7)), i*.035, .35)
    return out
cue("quiz-sting", BEATS["quizIn"] + .1, gameshow(), .12)
for i in range(3):
    cue(f"countdown-{i}", BEATS["countdown"] + i*.42, tick(), .14)
cue("whoosh-to-features", sc[2][0] - .1, whoosh(.32), .17)
for n, (line, word) in enumerate([(2, "number"), (3, "two"), (4, "three"), (5, "four"), (7, "five")], 1):
    t = wt(line, word)
    cue(f"feature-{n}-whoosh", t - .2, whoosh(.2), .10)
    cue(f"feature-{n}-pop", t - .02, pop(800 + 90*n), .10)
cue("ui-type-0", wt(2, "describe") + .1, click(), .12)
cue("ui-type-1", wt(2, "describe") + .3, click(), .10)
for i, k in enumerate([.5, .85, 1.2]):
    cue(f"ui-tick-{i}", wt(3, "shows") + k, tick(), .06)
cue("quiz-answer-correct", wt(6, "no") - .05, correct(), .13)
cue("quiz-confetti", wt(6, "no") + .05, confetti(), .10)
cue("results-chime", wt(7, "exactly"), ding(midi(86), .45), .07)
cue("whoosh-to-selfie", sc[5][0] - .1, whoosh(.3, up=False), .15)
cue("comment-pop", wt(8, "comment") - .05, pop(1100), .08)
cue("cta-sparkle", wt(8, "free") - .1, sparkle(), .11)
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
    "beats": {k: int(round(v*FPS)) for k, v in BEATS.items()},
}, open(f"{OUT_DATA}/timeline-features.json", "w"))
print("frames", N_FRAMES)
for L in lines: print("line", L["line"], round(L["start"], 2), round(L["end"], 2), " ".join(f"{w['w']}@{round(w['s']*FPS)}" for w in L["words"]))
print([(c["name"], c["frame"]) for c in cues])
