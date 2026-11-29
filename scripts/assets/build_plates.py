"""
Process curated public-domain art into the codex's plate treatment.

Usage: python3 -I scripts/assets/build_plates.py <sources-dir> <public-dir>

<sources-dir> holds the downloaded repositories (see docs/ASSETS.md):
  haeckel/   PNG/WebP plates from Kunstformen der Natur (Haeckel, 1904)
  dore/      JPG engravings from the Doré Bible Gallery (1866)

Two treatments, so plates from different centuries read as one set:
  specimen  - Haeckel colour plates: printed labels cropped, the paper (or black)
              ground keyed out to transparency, colours decontaminated so the
              specimens float on lacquer or washi alike.
  etching   - Doré engravings: contrast-normalised grayscale. The page inks them with
              blend modes: lights glow in a tint on lacquer, lines print like ink on washi.
"""
import sys
import os
import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(OUT, 'plates'), exist_ok=True)

# name -> (source, file, crop fraction (l,t,r,b), max height)
SPECIMENS = {
    'h-golden-star': '021', 'h-white-crack': '061', 'h-pigments': '085', 'h-red-stars': '040',
    'h-paired-green': '024', 'h-radiolaria-dark': '031', 'h-forest': '072', 'h-heraldic': '011',
    'h-orchids': '074', 'h-lizards': '079', 'h-shells': '053', 'h-gold-jelly': '028',
    'h-frost-crystals': '041', 'h-mosaic-green': '034', 'h-siphonophores': '059', 'h-coral-red': '065',
    'h-antelopes': '100', 'h-teal-jelly': '088', 'h-star-forms': '002', 'h-moths': '058',
    'h-fungi': '063', 'h-octopus': '054', 'h-red-jelly': '008', 'h-worms': '096',
    'h-nudibranchs': '043', 'h-bats': '067', 'h-anemones': '049', 'h-teal-scallops': '087',
    'h-hummingbirds': '099', 'h-pitchers': '062', 'h-turtles': '089', 'h-radial-dark': '091',
    'h-blue-jelly': '036', 'h-crown-medusa': '038', 'h-ammonites': '044', 'h-sea-stars': '010',
}

# full scenes: kept opaque (no keying) and framed by the page
FRAMED = {'h-pigments', 'h-forest', 'h-orchids', 'h-lizards', 'h-gold-jelly', 'h-teal-jelly', 'h-moths', 'h-worms',
          'h-anemones', 'h-teal-scallops', 'h-turtles'}

ETCHINGS = {
    'd-deluge': '004', 'd-tower': '006', 'd-army': '020', 'd-horses': '033', 'd-lightning': '034',
    'd-battle': '038', 'd-desert': '039', 'd-fire-battle': '040', 'd-plague': '048', 'd-furnace': '050',
    'd-storm-sea': '064', 'd-dark-forest': '084', 'd-storm-land': '099', 'd-pale-rider': '100',
    'd-dunes': '024', 'd-wanderer': '053',
}


def find(folder, stem):
    d = os.path.join(SRC, folder)
    for f in os.listdir(d):
        if os.path.splitext(f)[0] == stem:
            return os.path.join(d, f)
    raise FileNotFoundError(f'{folder}/{stem}')


def specimen(name, stem):
    im = Image.open(find('haeckel', stem)).convert('RGB')
    w, h = im.size
    # crop away the printed title, plate number and margins
    im = im.crop((int(w * 0.05), int(h * 0.07), int(w * 0.95), int(h * 0.94)))
    if name in FRAMED:
        im.thumbnail((860, 1180), Image.LANCZOS)
        path = os.path.join(OUT, 'plates', f'{name}.webp')
        im.save(path, 'WEBP', quality=64, method=4)
        return path, im.size, 1.0
    a = np.asarray(im).astype(np.float32) / 255.0
    border = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    lum_bg = float(np.median(border @ np.array([0.299, 0.587, 0.114])))
    light = lum_bg > 0.5
    # local paper estimate: specimens are darker (or lighter, on black plates) than their ground,
    # so a max (min) filter on a small copy recovers the toned paper under them
    small = im.resize((im.width // 8, im.height // 8), Image.BILINEAR)
    small = small.filter(ImageFilter.MaxFilter(9) if light else ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(6))
    bgmap = np.asarray(small.resize(im.size, Image.BICUBIC)).astype(np.float32) / 255.0
    dist = np.sqrt(((a - bgmap) ** 2).sum(axis=2))
    t0, t1 = (0.06, 0.24) if light else (0.06, 0.24)
    alpha = np.clip((dist - t0) / (t1 - t0), 0, 1)
    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
    alpha = np.asarray(alpha_img).astype(np.float32) / 255.0
    alpha = np.where(alpha < 0.10, 0.0, np.where(alpha > 0.94, 1.0, alpha))  # clean edges compress far better
    bg = bgmap
    # colour decontamination: remove the ground's tint from semi-transparent edges
    safe = np.maximum(alpha, 0.08)[..., None]
    rgb = np.clip((a - (1 - safe) * bg) / safe, 0, 1)
    rgba = np.dstack([rgb, alpha])
    out = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA')
    out.thumbnail((860, 1180), Image.LANCZOS)
    path = os.path.join(OUT, 'plates', f'{name}.webp')
    out.save(path, 'WEBP', quality=64, method=4, alpha_quality=55)
    return path, out.size, lum_bg


def etching(name, stem):
    im = Image.open(find('dore', stem)).convert('L')
    w, h = im.size
    im = im.crop((int(w * 0.035), int(h * 0.03), int(w * 0.965), int(h * 0.97)))
    im = ImageOps.autocontrast(im, cutoff=(1.5, 1.0))
    # gentle S-curve so midtones separate, then keep as grayscale
    a = np.asarray(im).astype(np.float32) / 255.0
    a = np.clip(0.5 + (a - 0.5) * 1.18, 0, 1) ** 1.05
    out = Image.fromarray((a * 255).astype(np.uint8), 'L')
    out.thumbnail((900, 1150), Image.LANCZOS)
    path = os.path.join(OUT, 'plates', f'{name}.webp')
    out.save(path, 'WEBP', quality=60, method=4)
    return path, out.size


total = 0
for name, stem in SPECIMENS.items():
    p, size, lb = specimen(name, stem)
    kb = os.path.getsize(p) // 1024
    total += kb
    print(f'specimen {name:22s} {size} ground={"light" if lb > .5 else "dark"} {kb}KB')
for name, stem in ETCHINGS.items():
    p, size = etching(name, stem)
    kb = os.path.getsize(p) // 1024
    total += kb
    print(f'etching  {name:22s} {size} {kb}KB')
print(f'total {total}KB')
