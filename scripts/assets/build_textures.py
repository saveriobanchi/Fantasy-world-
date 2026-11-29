"""
Generate the codex's material textures procedurally (numpy + PIL only).

Usage: python3 -I scripts/assets/build_textures.py <public-dir>

  washi.webp        tileable fibrous paper, warm cream (light-theme ground)
  lacquer.webp      tileable urushi black with brush drag and sheen (dark ground)
  goldleaf.webp     tileable beaten gold leaf: squares, seams, wrinkles, glints
  crazing.webp      tileable glaze crazing, white lines on transparent (overlay)
  marble-*.webp     suminagashi marbling — ink rings from dropped pigment
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(sys.argv[1], 'textures')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(1312)


def value_noise(size, cells, seed):
    """Tileable value noise in [0,1]."""
    r = np.random.default_rng(seed)
    grid = r.random((cells, cells)).astype(np.float32)
    tiled = np.tile(grid, (3, 3))
    img = Image.fromarray((tiled * 255).astype(np.uint8)).resize((size * 3, size * 3), Image.BICUBIC)
    a = np.asarray(img).astype(np.float32)[size:size * 2, size:size * 2] / 255.0
    return a


def fbm(size, base_cells, octaves, seed, gain=0.5):
    total = np.zeros((size, size), np.float32)
    amp, norm = 1.0, 0.0
    cells = base_cells
    for o in range(octaves):
        total += value_noise(size, cells, seed + o) * amp
        norm += amp
        amp *= gain
        cells *= 2
    return total / norm


def save(arr, name, quality=84):
    img = Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8))
    path = os.path.join(OUT, name)
    img.save(path, 'WEBP', quality=quality, method=6)
    print(f'{name:22s} {img.size} {os.path.getsize(path) // 1024}KB')


def washi(size=768):
    base = np.array([0.946, 0.914, 0.855], np.float32)
    mott = fbm(size, 4, 5, 11)
    cloud = fbm(size, 2, 4, 13)
    paper = base[None, None, :] * (0.93 + 0.07 * mott[..., None] + 0.05 * cloud[..., None])
    fibres = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(fibres)
    r = np.random.default_rng(7)
    for _ in range(2600):
        x, y = r.random(2) * size
        ang = r.random() * np.pi * 2
        length = 20 + r.random() * 120
        pts = []
        for t in np.linspace(0, 1, 8):
            ang += (r.random() - 0.5) * 0.5
            pts.append((x + np.cos(ang) * length * t, y + np.sin(ang) * length * t))
        shade = int(60 + r.random() * 140)
        for ox in (-size, 0, size):
            for oy in (-size, 0, size):
                d.line([(px + ox, py + oy) for px, py in pts], fill=shade, width=1)
    f = np.asarray(fibres.filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255.0
    paper = paper * (1 - 0.16 * f[..., None]) + 0.07 * f[..., None]
    grain = np.random.default_rng(3).normal(0, 0.012, (size, size, 1)).astype(np.float32)
    save(paper + grain, 'washi.webp', 86)


def lacquer(size=768):
    base = np.array([0.055, 0.043, 0.035], np.float32)
    drag = value_noise(size, 6, 21)
    streak = np.asarray(Image.fromarray((fbm(size, 48, 3, 31) * 255).astype(np.uint8)).resize((size, size)).filter(ImageFilter.BoxBlur(0))).astype(np.float32) / 255.0
    # horizontal brush drag: stretch noise along x
    s = Image.fromarray((fbm(size, 8, 4, 41) * 255).astype(np.uint8)).resize((size * 4, size // 6)).resize((size, size), Image.BICUBIC)
    brush = np.asarray(s).astype(np.float32) / 255.0
    shade = 0.82 + 0.28 * drag + 0.12 * (brush - 0.5) + 0.06 * (streak - 0.5)
    lac = base[None, None, :] * shade[..., None]
    lac += np.array([0.02, 0.012, 0.004], np.float32) * np.clip(brush - 0.55, 0, 1)[..., None]
    grain = np.random.default_rng(5).normal(0, 0.004, (size, size, 1)).astype(np.float32)
    save(lac + grain, 'lacquer.webp', 88)


def goldleaf(size=768):
    leaf = 96  # each beaten square
    n = size // leaf
    r = np.random.default_rng(9)
    tone = np.zeros((size, size), np.float32)
    seams = np.zeros((size, size), np.float32)
    for i in range(n):
        for j in range(n):
            tone[i * leaf:(i + 1) * leaf, j * leaf:(j + 1) * leaf] = r.normal(0, 0.06)
    # seams: slightly irregular lines at leaf boundaries (wrap-safe)
    yy, xx = np.mgrid[0:size, 0:size]
    jitter = (fbm(size, 8, 3, 61) - 0.5) * 6
    for k in range(0, size, leaf):
        seams += np.exp(-((((xx - k + jitter) % size) + 0.5) ** 2) / 3.0)
        seams += np.exp(-((((yy - k - jitter) % size) + 0.5) ** 2) / 3.0)
    seams = np.clip(seams, 0, 1)
    wrinkle = fbm(size, 10, 5, 71)
    ridge = 1 - np.abs(wrinkle * 2 - 1)
    light = 0.62 + 0.32 * ridge ** 3 + tone - 0.10 * seams + 0.18 * (fbm(size, 3, 2, 81) - 0.5)
    light = np.clip(light, 0, 1.2)
    lo = np.array([0.45, 0.29, 0.07], np.float32)
    mid = np.array([0.88, 0.66, 0.26], np.float32)
    hi = np.array([1.0, 0.93, 0.70], np.float32)
    t = light[..., None]
    gold = np.where(t < 0.7, lo + (mid - lo) * (t / 0.7), mid + (hi - mid) * np.clip((t - 0.7) / 0.5, 0, 1))
    glint = (np.random.default_rng(13).random((size, size)) > 0.9993).astype(np.float32)
    glint = np.asarray(Image.fromarray((glint * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255.0
    gold = gold + glint[..., None] * 0.9
    save(gold, 'goldleaf.webp', 86)


def crazing(size=768):
    """Voronoi crazing: lines where the nearest two seeds are almost equidistant."""
    r = np.random.default_rng(17)
    k = 70
    pts = r.random((k, 2)) * size
    pts = np.concatenate([pts + [ox, oy] for ox in (-size, 0, size) for oy in (-size, 0, size)])
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    warp_x = (fbm(size, 6, 3, 91) - 0.5) * 18
    warp_y = (fbm(size, 6, 3, 93) - 0.5) * 18
    px, py = xx + warp_x, yy + warp_y
    best = np.full((size, size), 1e9, np.float32)
    second = np.full((size, size), 1e9, np.float32)
    for (sx, sy) in pts:
        d = np.sqrt((px - sx) ** 2 + (py - sy) ** 2)
        m = d < best
        second = np.where(m, best, np.minimum(second, d))
        best = np.where(m, d, best)
    edge = np.clip(1 - (second - best) / 2.2, 0, 1) ** 1.5
    # vary line strength so it looks like real glaze crazing
    edge *= 0.45 + 0.55 * fbm(size, 5, 3, 97)
    img = np.zeros((size, size, 4), np.float32)
    img[..., :3] = 1.0
    img[..., 3] = edge
    out = Image.fromarray(np.clip(img * 255, 0, 255).astype(np.uint8), 'RGBA')
    path = os.path.join(OUT, 'crazing.webp')
    out.save(path, 'WEBP', quality=86, method=6)
    print(f'crazing.webp           {out.size} {os.path.getsize(path) // 1024}KB')


def marble(name, w, h, ground, inks, drops, seed):
    """Suminagashi: concentric rings from ink drops, combed by a flow field."""
    r = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # flow-field displacement (two layers of warp)
    def noise_wh(cells, sd):
        n = fbm(max(w, h), cells, 4, sd)
        return n[:h, :w]
    wx = (noise_wh(3, seed + 1) - 0.5) * 300 + (noise_wh(8, seed + 2) - 0.5) * 60
    wy = (noise_wh(3, seed + 3) - 0.5) * 160 + (noise_wh(8, seed + 4) - 0.5) * 40
    X, Y = xx + wx, yy + wy
    # smooth-min of distances so rings from neighbouring drops push into each other
    k = 0.035
    acc = np.zeros((h, w), np.float64)
    dists = []
    for i in range(drops):
        cx, cy = r.random() * w, r.random() * h
        d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
        dists.append(d)
        acc += np.exp(-k * d)
    field = (-np.log(acc + 1e-12) / k).astype(np.float32)
    owner = np.argmin(np.stack(dists), axis=0)
    period = 34 + 10 * r.random()
    phase = field / period * np.pi * 2
    line = np.clip((np.cos(phase) - 0.80) / 0.20, 0, 1) ** 0.8           # fine primary rings
    faint = np.clip((np.cos(phase + np.pi) - 0.93) / 0.07, 0, 1) * 0.45   # hair-thin secondary rings
    img = np.ones((h, w, 3), np.float32) * np.array(ground, np.float32)
    for idx, ink in enumerate(inks):
        sel = (((owner + (field // (period * 4)).astype(np.int64)) % len(inks)) == idx).astype(np.float32)
        m = ((line + faint) * sel)[..., None] * 0.82
        img = img * (1 - m) + np.array(ink, np.float32) * m
    grain = np.random.default_rng(seed + 9).normal(0, 0.01, (h, w, 1)).astype(np.float32)
    img = img + grain
    out = Image.fromarray(np.clip(img * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    path = os.path.join(OUT, name)
    out.save(path, 'WEBP', quality=82, method=6)
    print(f'{name:22s} {out.size} {os.path.getsize(path) // 1024}KB')


washi()
lacquer()
goldleaf()
crazing()
marble('marble-ink.webp', 1400, 800, (0.94, 0.91, 0.85), [(0.10, 0.08, 0.07), (0.36, 0.30, 0.26)], 9, 101)
marble('marble-gold.webp', 1400, 800, (0.06, 0.045, 0.035), [(0.86, 0.64, 0.25), (0.55, 0.38, 0.12)], 8, 202)
marble('marble-seal.webp', 1400, 800, (0.93, 0.89, 0.82), [(0.72, 0.17, 0.10), (0.20, 0.27, 0.52), (0.12, 0.09, 0.08)], 10, 303)
marble('marble-indigo.webp', 1400, 800, (0.07, 0.08, 0.13), [(0.34, 0.47, 0.86), (0.78, 0.82, 0.88)], 9, 404)
marble('marble-verdigris.webp', 1400, 800, (0.05, 0.08, 0.07), [(0.25, 0.76, 0.65), (0.86, 0.66, 0.30)], 9, 505)
