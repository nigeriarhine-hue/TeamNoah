"""
Re-theme genuine Noah screenshots (dark UI) into the light Noah look, pixel for pixel.
Only colour changes: every pixel keeps its position, so all text, findings, numbers and controls
are exactly what Noah showed. Perceptual (CIELAB) lightness is inverted with a gentle curve while
hue/chroma are kept, so the amber/violet/green accents stay recognisable.

Usage: python scripts/light_theme.py OUT_DIR IMG [IMG ...]
"""
import sys, os
import numpy as np
from PIL import Image

def srgb_to_lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def lin_to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)

M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
Minv = np.linalg.inv(M)
WHITE = np.array([0.95047, 1.0, 1.08883])

def f(t):
    d = 6 / 29
    return np.where(t > d ** 3, np.cbrt(t), t / (3 * d * d) + 4 / 29)

def finv(t):
    d = 6 / 29
    return np.where(t > d, t ** 3, 3 * d * d * (t - 4 / 29))

def to_lab(rgb):
    xyz = srgb_to_lin(rgb) @ M.T / WHITE
    fx, fy, fz = f(xyz[..., 0]), f(xyz[..., 1]), f(xyz[..., 2])
    return np.stack([116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)], -1)

def to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    fx, fz = fy + lab[..., 1] / 500, fy - lab[..., 2] / 200
    xyz = np.stack([finv(fx), finv(fy), finv(fz)], -1) * WHITE
    return lin_to_srgb(xyz @ Minv.T)

def lighten(img):
    rgb = np.asarray(img.convert("RGB"), dtype=np.float64) / 255
    lab = to_lab(rgb)
    L = lab[..., 0] / 100
    # dark bg (L~0.1) -> ~0.96 page;  white text (L~0.95) -> ~0.17 ink;  mid greys stay mid
    newL = 97.5 - 82 * np.power(np.clip(L, 0, 1), 1.25)
    chroma = np.hypot(lab[..., 1], lab[..., 2])
    # neutrals get a faint warm-lavender tint (Noah light page); saturated accents keep their colour
    neutral = np.clip(1 - chroma / 12, 0, 1)
    a = lab[..., 1] * (1 - 0.5 * neutral) + 1.0 * neutral
    b = lab[..., 2] * (1 - 0.5 * neutral) + (-1.5) * neutral
    out = to_rgb(np.stack([newL, a, b], -1))
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))

if __name__ == "__main__":
    out_dir = sys.argv[1]
    os.makedirs(out_dir, exist_ok=True)
    for p in sys.argv[2:]:
        name = os.path.splitext(os.path.basename(p))[0] + ".png"
        lighten(Image.open(p)).save(os.path.join(out_dir, name), optimize=True)
        print("wrote", os.path.join(out_dir, name))
