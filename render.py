#!/usr/bin/env python3
"""Videoclip animado estilo videojuego de mundo abierto de los 2000.
Uso:  python3 render.py frames t1 t2 ...   -> PNG de prueba en out/
      python3 render.py seg i j ...        -> escenas en out/seg_XX.mp4
"""
import sys, os, json, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
GF = '/usr/share/fonts/truetype/google-fonts/ofl/'
F_ANTON = GF + 'anton/Anton-Regular.ttf'
F_ARCH = GF + 'archivoblack/ArchivoBlack-Regular.ttf'
F_COMIC = GF + 'comicrelief/ComicRelief-Bold.ttf'
F_CJK = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'

LYR = json.load(open(os.path.join(HERE, 'letra_sincronizada.json')))
KICKS = np.load(os.path.join(HERE, 'kicks.npy'))
DUR = 135.42
NFR = int(math.ceil(DUR * FPS))

SEGS = [(0, 3.3, 'intro'), (3.3, 13.0, 'coro'), (13.0, 25.6, 'v1'), (25.6, 39.6, 'v2'),
        (39.6, 51.7, 'puente'), (51.7, 61.4, 'coro'), (61.4, 63.0, 'mapa'), (63.0, 73.7, 'v3'),
        (73.7, 83.6, 'v4'), (83.6, 93.4, 'coro'), (93.4, 123.5, 'outro'), (123.5, 125.0, 'grito'),
        (125.0, DUR, 'cierre')]

def rng(seed): return np.random.default_rng(seed)
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)

# ---------------------------------------------------------------- texto
_tc = {}
def txt(s, font, size, fill=(255, 255, 255), stroke=0, sfill=(0, 0, 0), index=0):
    """Sprite de texto (bgr uint8, alpha float32 HxWx1). Colores en BGR."""
    k = (s, font, size, fill, stroke, sfill, index)
    if k in _tc: return _tc[k]
    f = ImageFont.truetype(font, size, index=index)
    bb = f.getbbox(s, stroke_width=stroke)
    w, h = bb[2] - bb[0] + 8, bb[3] - bb[1] + 8
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((-bb[0] + 4, -bb[1] + 4), s, font=f, fill=fill[::-1] + (255,),
                            stroke_width=stroke, stroke_fill=sfill[::-1] + (255,))
    a = np.array(im)
    r = (np.ascontiguousarray(a[:, :, 2::-1]), (a[:, :, 3:4].astype(np.float32) / 255))
    _tc[k] = r
    return r

def blit(img, spr, x, y, a=1.0, anchor='tl'):
    rgb, al = spr
    h, w = rgb.shape[:2]
    if anchor == 'c': x, y = x - w // 2, y - h // 2
    elif anchor == 'tr': x = x - w
    elif anchor == 'bc': x, y = x - w // 2, y - h
    elif anchor == 'tc': x = x - w // 2
    x, y = int(x), int(y)
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, img.shape[1]), min(y + h, img.shape[0])
    if x0 >= x1 or y0 >= y1 or a <= 0: return
    sr = rgb[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    sa = al[y0 - y:y1 - y, x0 - x:x1 - x] * a
    reg = img[y0:y1, x0:x1].astype(np.float32)
    img[y0:y1, x0:x1] = (reg + (sr - reg) * sa).astype(np.uint8)

def scale_spr(spr, s):
    rgb, al = spr
    h, w = rgb.shape[:2]
    nw, nh = max(1, int(w * s)), max(1, int(h * s))
    return cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_LINEAR), \
        cv2.resize(al[:, :, 0], (nw, nh), interpolation=cv2.INTER_LINEAR)[:, :, None]

def rot_spr(spr, deg):
    rgb, al = spr
    h, w = rgb.shape[:2]
    M = cv2.getRotationMatrix2D((w / 2, h / 2), deg, 1)
    c, s = abs(M[0, 0]), abs(M[0, 1]); nw, nh = int(h * s + w * c), int(h * c + w * s)
    M[0, 2] += nw / 2 - w / 2; M[1, 2] += nh / 2 - h / 2
    return cv2.warpAffine(rgb, M, (nw, nh)), cv2.warpAffine(al[:, :, 0], M, (nw, nh))[:, :, None]

def glow_add(img, layer, k=31, gain=1.6):
    """Suma un halo de `layer` (uint8) calculado a cuarto de tamaño."""
    sm = cv2.resize(layer, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    sm = cv2.GaussianBlur(sm, (0, 0), k / 4)
    big = cv2.resize(sm, (W, H), interpolation=cv2.INTER_LINEAR)
    return cv2.addWeighted(img, 1, big, gain, 0)

def vgrad(top, bot, h=H, w=W, y0=0, y1=None):
    y1 = h if y1 is None else y1
    f = np.clip((np.arange(h) - y0) / max(1, (y1 - y0)), 0, 1)[:, None, None]
    col = np.array(top, np.float32) * (1 - f) + np.array(bot, np.float32) * f
    return np.repeat(col, w, axis=1).astype(np.uint8)

def poly(img, pts, col): cv2.fillPoly(img, [np.array(pts, np.int32)], col, cv2.LINE_AA)

def star_pts(cx, cy, r, r2=None, n=5, rot=-90):
    r2 = r * 0.45 if r2 is None else r2
    return [(cx + (r if i % 2 == 0 else r2) * math.cos(math.radians(rot + i * 180 / n)),
             cy + (r if i % 2 == 0 else r2) * math.sin(math.radians(rot + i * 180 / n))) for i in range(2 * n)]

def alpha_fill(img, mask_u8, col):
    """Pinta `col` sobre img con alpha=mask (uint8 0..255)."""
    a = mask_u8.astype(np.uint16)[:, :, None]
    img[:] = ((img.astype(np.uint16) * (255 - a) + np.array(col, np.uint16) * a) // 255).astype(np.uint8)

# ---------------------------------------------------------------- ritmo
def kick_pulse(t, dec=0.14):
    i = np.searchsorted(KICKS, t) - 1
    if i < 0: return 0.
    return math.exp(-(t - KICKS[i]) / dec)
def beat_phase(t): return ((t - 2.6) / 0.64) % 1.0

# ---------------------------------------------------------------- personaje (de espaldas)
def guy(img, cx, gy, s, t, hood=(40, 40, 160), pants=(70, 45, 30), skin=(80, 110, 150),
        cap=(20, 20, 20), arm_up=True, sit=False):
    bob = abs(math.sin(math.pi * beat_phase(t))) * 7 * s
    gy2 = gy - bob
    P = lambda x, y: (cx + x * s, gy2 - y * s)
    dark = tuple(int(c * .6) for c in hood)
    if not sit:
        poly(img, [P(-75, 230), P(-8, 230), P(-14, 10), P(-70, 10)], pants)
        poly(img, [P(8, 230), P(75, 230), P(70, 10), P(14, 10)], pants)
        cv2.ellipse(img, (int(cx - 45 * s), int(gy2 - 4 * s)), (int(42 * s), int(18 * s)), 0, 0, 360, (235, 235, 235), -1, cv2.LINE_AA)
        cv2.ellipse(img, (int(cx + 45 * s), int(gy2 - 4 * s)), (int(42 * s), int(18 * s)), 0, 0, 360, (235, 235, 235), -1, cv2.LINE_AA)
    # torso sudadera
    poly(img, [P(-105, 420), P(105, 420), P(88, 215), P(-88, 215)], hood)
    poly(img, [P(-88, 245), P(88, 245), P(88, 215), P(-88, 215)], dark)
    # brazos
    poly(img, [P(-105, 420), P(-135, 400), P(-130, 250), P(-100, 250)], hood)
    cv2.circle(img, (int(P(-116, 240)[0]), int(P(-116, 240)[1])), int(17 * s), skin, -1, cv2.LINE_AA)
    if arm_up:
        poly(img, [P(105, 420), P(138, 395), P(150, 330), P(118, 318)], hood)
        poly(img, [P(150, 330), P(118, 318), P(70, 440), P(95, 455)], hood)
        hx, hy = P(78, 455)
        cv2.circle(img, (int(hx), int(hy)), int(16 * s), skin, -1, cv2.LINE_AA)
        cv2.line(img, (int(hx), int(hy)), (int(hx + 26 * s), int(hy - 10 * s)), (200, 220, 235), max(2, int(7 * s)), cv2.LINE_AA)
        cv2.circle(img, (int(hx + 27 * s), int(hy - 10 * s)), max(2, int(5 * s)), (40, 120, 255), -1, cv2.LINE_AA)
    else:
        poly(img, [P(105, 420), P(135, 400), P(130, 250), P(100, 250)], hood)
        cv2.circle(img, (int(P(116, 240)[0]), int(P(116, 240)[1])), int(17 * s), skin, -1, cv2.LINE_AA)
    # capucha, cuello, cabeza, gorra
    cv2.ellipse(img, (int(cx), int(gy2 - 420 * s)), (int(80 * s), int(28 * s)), 0, 180, 360, dark, -1, cv2.LINE_AA)
    cv2.rectangle(img, (int(cx - 22 * s), int(gy2 - 455 * s)), (int(cx + 22 * s), int(gy2 - 420 * s)), skin, -1)
    cv2.circle(img, (int(cx), int(gy2 - 495 * s)), int(56 * s), (30, 30, 35), -1, cv2.LINE_AA)
    cv2.ellipse(img, (int(cx), int(gy2 - 512 * s)), (int(60 * s), int(48 * s)), 0, 180, 360, cap, -1, cv2.LINE_AA)
    cv2.rectangle(img, (int(cx - 60 * s), int(gy2 - 515 * s)), (int(cx + 60 * s), int(gy2 - 500 * s)), cap, -1)
    return (cx + 105 * s, gy2 - 465 * s)  # punta del porro

def smoke(img, t, ox, oy, s=1.0, n=46, col=(215, 215, 220), strength=0.55, spread=1.0):
    q = np.zeros((H // 4, W // 4), np.float32)
    life = 3.2
    for k in range(n):
        age = (t + k / n * life) % life
        u = age / life
        x = ox + (math.sin(k * 1.7 + t * 0.9) * 40 * u + 60 * u * spread) * s
        y = oy - 380 * u * s
        r = (10 + 95 * u) * s
        cv2.circle(q, (int(x / 4), int(y / 4)), max(1, int(r / 4)), float((1 - u) * 0.8), -1, cv2.LINE_AA)
    q = cv2.GaussianBlur(q, (0, 0), 5)
    m = np.clip(cv2.resize(q, (W, H)) * strength * 255, 0, 255).astype(np.uint8)
    alpha_fill(img, m, col)

# ---------------------------------------------------------------- fondos
_L = {}
def layer(name, fn):
    if name not in _L: _L[name] = fn()
    return _L[name]

def palm(img, x, gy, h, col):
    pts = [(x + 30 * math.sin(i / 20 * 1.6) * (i / 20), gy - h * i / 20) for i in range(21)]
    for i in range(20):
        cv2.line(img, tuple(map(int, pts[i])), tuple(map(int, pts[i + 1])), col, int(16 - i * 0.4), cv2.LINE_AA)
    tx, ty = pts[-1]
    for a in range(0, 360, 40):
        ang = math.radians(a)
        for j in range(12):
            u = j / 12
            px = tx + math.cos(ang) * 150 * u
            py = ty + math.sin(ang) * 60 * u + 90 * u * u
            cv2.circle(img, (int(px), int(py)), int(10 - 6 * u), col, -1, cv2.LINE_AA)

def skyline(img, ybase, col, seed, hmin=60, hmax=260, wmin=40, wmax=130, lights=None):
    r = rng(seed); x = -20
    while x < W:
        w = int(r.integers(wmin, wmax)); h = int(r.integers(hmin, hmax))
        cv2.rectangle(img, (x, ybase - h), (x + w, ybase), col, -1)
        if lights is not None:
            for yy in range(ybase - h + 12, ybase - 8, 18):
                for xx in range(x + 8, x + w - 8, 16):
                    if r.random() < 0.35: cv2.rectangle(img, (xx, yy), (xx + 6, yy + 8), lights, -1)
        x += w + int(r.integers(0, 12))

def L_sunset():
    img = vgrad((90, 30, 60), (60, 140, 255), y0=0, y1=640)
    cv2.circle(img, (1300, 610), 150, (120, 210, 255), -1, cv2.LINE_AA)
    g = np.zeros_like(img); cv2.circle(g, (1300, 610), 160, (60, 150, 255), -1)
    img = glow_add(img, g, 120, 1.2)
    skyline(img, 640, (70, 30, 60), 3)
    img[640:] = vgrad((40, 30, 45), (25, 20, 25), h=H - 640)
    poly(img, [(860, 640), (1060, 640), (1900, H), (20, H)], (55, 50, 55))
    for i in range(8):
        y0 = 650 + (i ** 2) * 7; y1 = y0 + 10 + i * 4
        poly(img, [(960 - 2 - i, y0), (960 + 2 + i, y0), (960 + 3 + i * 2, y1), (960 - 3 - i * 2, y1)], (120, 200, 230))
    for x, h in [(140, 560), (330, 470), (1600, 520), (1800, 600)]:
        palm(img, x, 650, h, (40, 20, 35))
    return img

def L_night_street():
    img = L_sunset().copy()
    img = (img.astype(np.float32) * np.array([0.55, 0.35, 0.3])).astype(np.uint8)
    img[:640] = vgrad((40, 10, 10), (90, 40, 50), h=640)
    skyline(img, 640, (35, 20, 25), 3, lights=(90, 200, 240))
    return img

CJK_SIGNS = ['東京', '本物', '煙', 'ラーメン', 'カラオケ', '電気', '夜', '金']
NEON = [(255, 80, 255), (255, 255, 60), (80, 255, 255), (60, 120, 255), (255, 120, 60), (120, 255, 120)]

def L_tokyo():
    base = vgrad((40, 8, 15), (150, 40, 140), y0=0, y1=560)
    signs_on = np.zeros_like(base); signs_off = np.zeros_like(base)
    r = rng(7)
    skyline(base, 560, (60, 25, 40), 11, 150, 420, 60, 160, lights=(120, 160, 200))
    base[560:] = vgrad((50, 25, 35), (20, 15, 20), h=H - 560)
    # fachadas en perspectiva
    for side in (-1, 1):
        for i in range(6):
            x0 = 960 + side * (200 + i * 140); x1 = 960 + side * (200 + (i + 1) * 140 + i * 30)
            top0 = 560 - 260 - i * 90; top1 = 560 - 260 - (i + 1) * 90
            bot0 = 560 + 40 + i * 70; bot1 = 560 + 40 + (i + 1) * 70
            c = (35 + i * 6, 20 + i * 4, 30 + i * 6)
            poly(base, [(x0, top0), (x1, top1), (x1, bot1), (x0, bot0)], c)
            # cartel vertical
            sx = (x0 + x1) // 2; sw = 46 + i * 12; sh = 170 + i * 50
            sy = (top0 + bot0) // 2 - sh // 2 - 40
            colr = NEON[(i * 2 + (side > 0)) % len(NEON)]
            word = CJK_SIGNS[(i * 2 + (side > 0)) % len(CJK_SIGNS)]
            cv2.rectangle(base, (sx - sw // 2 - 6, sy - 6), (sx + sw // 2 + 6, sy + sh + 6), (25, 15, 20), -1)
            cv2.rectangle(signs_on, (sx - sw // 2 - 6, sy - 6), (sx + sw // 2 + 6, sy + sh + 6), colr, 4, cv2.LINE_AA)
            cv2.rectangle(signs_off, (sx - sw // 2 - 6, sy - 6), (sx + sw // 2 + 6, sy + sh + 6), tuple(c // 5 for c in colr), 4)
            fs = int(sw * 0.8)
            for j, ch in enumerate(word):
                sp = txt(ch, F_CJK, fs, colr)
                cy = sy + 8 + j * (fs + 6) + fs // 2
                if cy > sy + sh: break
                blit(signs_on, sp, sx, cy, anchor='c')
                blit(signs_off, sp, sx, cy, a=0.18, anchor='c')
    # carretera mojada
    poly(base, [(900, 560), (1020, 560), (1600, H), (320, H)], (40, 30, 40))
    lit = cv2.add(base, signs_on); lit = glow_add(lit, signs_on, 40, 1.8)
    off = cv2.add(base, signs_off)
    for im in (lit, off):  # reflejo en el suelo
        band = im[380:560][::-1]
        refl = cv2.resize(band, (W, H - 560))
        im[560:] = cv2.addWeighted(im[560:], 0.75, refl, 0.35, 0)
    return lit, off

def L_pekin():
    img = vgrad((30, 20, 80), (60, 120, 230), y0=0, y1=620)
    cv2.circle(img, (520, 300), 70, (170, 220, 255), -1, cv2.LINE_AA)
    skyline(img, 620, (40, 30, 70), 5, 60, 200)
    col = (25, 15, 40)
    cx = 1150
    # pagoda
    for i in range(5):
        w = 360 - i * 55; y = 600 - i * 90
        cv2.rectangle(img, (cx - w // 2 + 30, y - 70), (cx + w // 2 - 30, y), col, -1)
        poly(img, [(cx - w // 2 - 40, y - 60), (cx - w // 2 - 10, y - 90), (cx + w // 2 + 10, y - 90),
                   (cx + w // 2 + 40, y - 60), (cx + w // 2 - 20, y - 70), (cx - w // 2 + 20, y - 70)], col)
    poly(img, [(cx - 10, 150), (cx + 10, 150), (cx + 4, 60), (cx - 4, 60)], col)
    img[620:] = vgrad((40, 30, 60), (20, 15, 30), h=H - 620)
    cv2.rectangle(img, (0, 600), (W, 640), (30, 25, 55), -1)
    sp = txt('北京', F_CJK, 120, (60, 60, 255), index=2)
    g = np.zeros_like(img); blit(g, sp, 300, 760, anchor='c')
    img = cv2.add(img, g); img = glow_add(img, g, 30, 1.5)
    return img

def L_burger():
    img = vgrad((110, 105, 100), (70, 68, 66))
    img[700:] = (55, 55, 58)
    cv2.rectangle(img, (620, 380), (1300, 760), (70, 80, 95), -1)
    cv2.rectangle(img, (600, 340), (1320, 400), (60, 60, 160), -1)
    for i in range(10):
        cv2.rectangle(img, (620 + i * 68, 400), (654 + i * 68, 440), (230, 230, 230) if i % 2 else (60, 60, 200), -1)
    cv2.rectangle(img, (680, 470), (1240, 700), (40, 45, 55), -1)
    cv2.rectangle(img, (660, 700), (1260, 760), (90, 100, 120), -1)
    sp = txt('BURGUER 24H', F_ANTON, 90, (110, 200, 240))
    blit(img, sp, 960, 220, anchor='c')
    return img

def L_dock():
    img = vgrad((40, 15, 10), (90, 50, 25), y0=0, y1=560)
    cv2.circle(img, (1450, 220), 90, (220, 235, 245), -1, cv2.LINE_AA)
    g = np.zeros_like(img); cv2.circle(g, (1450, 220), 100, (120, 110, 90), -1)
    img = glow_add(img, g, 80, 1.0)
    skyline(img, 560, (30, 15, 15), 9, 30, 140, lights=(80, 160, 200))
    img[560:] = vgrad((70, 35, 15), (30, 15, 5), h=H - 560)
    poly(img, [(0, 760), (720, 600), (760, 610), (0, 860)], (40, 60, 80))
    for i in range(14):
        x = 60 + i * 52; y = 760 - i * 11
        cv2.line(img, (x, y), (x, y + 140 - i * 6), (25, 35, 50), 10)
    return img

def L_highway():
    img = vgrad((50, 15, 10), (100, 45, 40), y0=0, y1=600)
    skyline(img, 600, (40, 20, 20), 21, 80, 380, 50, 140, lights=(100, 200, 255))
    img[600:] = (30, 28, 30)
    cv2.rectangle(img, (0, 820), (W, 990), (45, 42, 45), -1)
    cv2.rectangle(img, (0, 812), (W, 822), (150, 150, 150), -1)
    return img

def L_penthouse():
    img = np.full((H, W, 3), (40, 18, 30), np.uint8)
    win = vgrad((50, 10, 15), (110, 40, 70), h=760, w=1500)
    skyline(win, 760, (45, 20, 30), 31, 150, 560, 50, 150, lights=(110, 210, 255))
    img[80:840, 210:1710] = win
    for x in range(210, 1711, 300): cv2.rectangle(img, (x - 6, 80), (x + 6, 840), (20, 10, 15), -1)
    cv2.rectangle(img, (210, 450), (1710, 462), (20, 10, 15), -1)
    img[840:] = vgrad((60, 30, 45), (30, 15, 22), h=H - 840)
    # sofá
    cv2.rectangle(img, (520, 760), (1400, 980), (30, 10, 70), -1)
    cv2.rectangle(img, (480, 700), (560, 980), (25, 8, 60), -1)
    cv2.rectangle(img, (1360, 700), (1440, 980), (25, 8, 60), -1)
    return img

def L_horror():
    img = vgrad((20, 8, 8), (60, 30, 30), y0=0, y1=700)
    cv2.circle(img, (960, 330), 190, (200, 220, 230), -1, cv2.LINE_AA)
    g = np.zeros_like(img); cv2.circle(g, (960, 330), 200, (110, 110, 110), -1)
    img = glow_add(img, g, 100, 1.1)
    img[700:] = vgrad((25, 20, 20), (8, 6, 6), h=H - 700)
    r = rng(13)
    def branch(x, y, ang, ln, th):
        if th < 2 or ln < 15: return
        x2, y2 = x + math.cos(ang) * ln, y + math.sin(ang) * ln
        cv2.line(img, (int(x), int(y)), (int(x2), int(y2)), (5, 5, 5), int(th), cv2.LINE_AA)
        for d in (-0.5, 0.45):
            branch(x2, y2, ang + d + r.normal(0, .15), ln * 0.72, th * 0.68)
    for x in (250, 1650, 520, 1400):
        branch(x, 760, -math.pi / 2 + r.normal(0, .1), 210, 26)
    poly(img, [(760, 760), (760, 640), (880, 560), (1000, 640), (1000, 760)], (8, 6, 6))
    cv2.rectangle(img, (860, 660), (900, 700), (60, 160, 230), -1)
    return img

def L_castle():
    img = np.full((H, W, 3), (70, 75, 80), np.uint8)
    r = rng(17)
    for y in range(0, H, 60):
        off = 0 if (y // 60) % 2 == 0 else 60
        for x in range(-off, W, 120):
            c = int(r.integers(55, 85))
            cv2.rectangle(img, (x + 3, y + 3), (x + 117, y + 57), (c, c + 4, c + 8), -1)
    for cx in (420, 1500):
        cv2.rectangle(img, (cx - 110, 200), (cx + 110, 520), (60, 30, 20), -1)
        cv2.ellipse(img, (cx, 200), (110, 110), 0, 180, 360, (60, 30, 20), -1)
        cv2.circle(img, (cx + 40, 170), 40, (200, 220, 230), -1, cv2.LINE_AA)
    img[840:] = vgrad((40, 50, 60), (20, 25, 30), h=H - 840)
    # espejo y silla de barbero
    cv2.rectangle(img, (760, 180), (1160, 620), (40, 140, 190), -1)
    cv2.rectangle(img, (775, 195), (1145, 605), (120, 110, 100), -1)
    cv2.rectangle(img, (820, 700), (1100, 760), (30, 30, 120), -1)
    cv2.rectangle(img, (850, 560), (1070, 700), (30, 30, 120), -1)
    cv2.rectangle(img, (940, 760), (980, 900), (150, 150, 150), -1)
    cv2.ellipse(img, (960, 905), (120, 20), 0, 0, 360, (120, 120, 120), -1, cv2.LINE_AA)
    return img

def L_notebook():
    img = np.full((H, W, 3), (215, 240, 248), np.uint8)
    for y in range(160, H, 64): cv2.line(img, (0, y), (W, y), (225, 190, 150), 2)
    cv2.line(img, (230, 0), (230, H), (120, 120, 230), 3)
    for y in range(80, H, 130): cv2.circle(img, (90, y), 26, (60, 60, 60), -1, cv2.LINE_AA)
    return img

# ---------- cancha de barrio con graffitis
def graffiti(word, font, size, fill_top, fill_bot, outline, deg=-4, wave=10):
    f = ImageFont.truetype(font, size)
    bb = f.getbbox(word, stroke_width=28)
    w, h = bb[2] - bb[0] + 60, bb[3] - bb[1] + 60
    pos = (-bb[0] + 30, -bb[1] + 30)
    def layer_(fill, sw):
        im = Image.new('L', (w, h), 0)
        ImageDraw.Draw(im).text(pos, word, font=f, fill=255, stroke_width=sw, stroke_fill=255)
        return np.array(im)
    m_out = layer_(255, 28); m_mid = layer_(255, 14); m_in = layer_(255, 0)
    grad = vgrad(fill_top, fill_bot, h=h, w=w)
    rgb = np.zeros((h, w, 3), np.uint8); rgb[:] = (10, 10, 10)
    rgb[m_mid > 128] = outline
    sel = m_in > 128; rgb[sel] = grad[sel]
    # brillos
    hl = np.zeros((h, w), np.uint8)
    hl[: h // 3] = 1
    rgb[(m_in > 128) & (hl > 0) & ((np.arange(w)[None, :] // 14) % 6 == 0)] = (255, 255, 255)
    al = m_out.astype(np.float32) / 255
    # ondulado
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    mx = xx; my = yy + wave * np.sin(xx / w * 2 * math.pi * 1.5)
    rgb = cv2.remap(rgb, mx, my, cv2.INTER_LINEAR)
    al = cv2.remap(al, mx, my, cv2.INTER_LINEAR)
    spr = (rgb, al[:, :, None])
    return rot_spr(spr, deg)

def L_court(night=False):
    sky = vgrad((140, 60, 40), (90, 160, 250), y0=0, y1=330) if not night else vgrad((40, 10, 8), (80, 35, 40), y0=0, y1=330)
    img = sky
    skyline(img, 330, (70, 40, 50) if not night else (30, 18, 22), 41, 60, 200, lights=None if not night else (90, 190, 240))
    # muro de hormigón
    wall = vgrad((150, 155, 160), (115, 120, 125), h=420, w=W)
    r = rng(5)
    for x in range(0, W, 160): cv2.line(wall, (x, 0), (x, 420), (100, 104, 108), 3)
    img[300:720] = wall
    # tags de relleno
    tags = ['ALM', 'ZK', 'R2', 'XXL', 'LOKO', '46', 'NKS']
    for i, tg in enumerate(tags):
        sp = txt(tg, F_COMIC, int(r.integers(50, 90)), tuple(int(v) for v in r.integers(20, 120, 3)), 3, (240, 240, 240))
        blit(img, rot_spr(sp, float(r.uniform(-15, 15))), int(r.integers(60, W - 100)), int(r.integers(560, 680)), a=0.75, anchor='c')
    g1 = graffiti('WHO IS THIS?', F_ARCH, 120, (80, 255, 255), (40, 120, 255), (200, 40, 160), deg=-5)
    g2 = graffiti('SAMARROS', F_ARCH, 150, (255, 255, 120), (255, 120, 40), (40, 40, 230), deg=4, wave=14)
    blit(img, scale_spr(g1, 0.68), 410, 470, anchor='c')
    blit(img, scale_spr(g2, 0.68), 1500, 480, anchor='c')
    # valla
    for x in range(0, W, 40):
        cv2.line(img, (x, 300), (x + 40, 260), (80, 80, 80), 1); cv2.line(img, (x + 40, 300), (x, 260), (80, 80, 80), 1)
    cv2.line(img, (0, 260), (W, 260), (60, 60, 60), 4)
    # suelo de la pista (perspectiva)
    img[720:] = vgrad((70, 95, 150), (55, 75, 120), h=H - 720) if not night else vgrad((45, 50, 70), (30, 32, 45), h=H - 720)
    lc = (230, 230, 235) if not night else (160, 160, 170)
    cv2.line(img, (0, 740), (W, 740), lc, 5, cv2.LINE_AA)
    poly(img, [(760, 740), (1160, 740), (1300, 1000), (620, 1000)], (60, 60, 170) if not night else (40, 40, 100))
    cv2.polylines(img, [np.array([(760, 740), (620, 1000), (1300, 1000), (1160, 740)], np.int32)], False, lc, 5, cv2.LINE_AA)
    cv2.ellipse(img, (960, 1000), (190, 60), 0, 180, 360, lc, 5, cv2.LINE_AA)
    cv2.ellipse(img, (960, 760), (620, 330), 0, 0, 180, lc, 5, cv2.LINE_AA)
    # canasta
    cv2.rectangle(img, (948, 380), (972, 745), (50, 50, 50), -1)
    cv2.rectangle(img, (850, 300), (1070, 430), (235, 235, 235), -1)
    cv2.rectangle(img, (850, 300), (1070, 430), (40, 40, 40), 5)
    cv2.rectangle(img, (920, 360), (1000, 420), (40, 40, 200), 4)
    cv2.ellipse(img, (960, 440), (52, 12), 0, 0, 360, (30, 90, 240), 5, cv2.LINE_AA)
    for k in range(-4, 5):
        cv2.line(img, (960 + k * 12, 444), (960 + k * 8, 500), (240, 240, 240), 2, cv2.LINE_AA)
    if night:
        img = (img.astype(np.float32) * 0.55).astype(np.uint8)
        cone = np.zeros((H, W), np.uint8)
        poly(cone, [(1700, 120), (1760, 120), (2100, H), (1100, H)], 90)
        cone = cv2.GaussianBlur(cone, (0, 0), 40)
        alpha_fill(img, cone, (170, 230, 255))
        cv2.line(img, (1730, 120), (1730, H), (30, 30, 30), 14)
    return img, (410, 470), (1500, 480)

# ---------- mapa de la ciudad
MAPN = 2048
def L_map(labels=True):
    m = np.full((MAPN, MAPN, 3), (125, 85, 45), np.uint8)
    r = rng(99)
    ang = np.linspace(0, 2 * math.pi, 90, endpoint=False)
    rad = 820 + 90 * np.sin(ang * 3 + 1) + 60 * np.sin(ang * 7) + 40 * np.cos(ang * 5)
    pts = np.stack([1024 + rad * np.cos(ang), 1024 + rad * np.sin(ang)], 1).astype(np.int32)
    cv2.fillPoly(m, [pts], (120, 165, 160), cv2.LINE_AA)
    cv2.circle(m, (1700, 1700), 160, (120, 165, 160), -1, cv2.LINE_AA)
    # zonas
    zones = [((700, 650), (140, 170, 190), 'JAPÓN'), ((1350, 700), (110, 140, 200), 'PEKÍN'),
             ((1000, 1050), (150, 150, 150), 'EL BARRIO'), ((650, 1350), (120, 150, 120), 'CASTILLO'),
             ((1380, 1350), (160, 175, 200), 'PENTHOUSE'), ((1700, 1700), (150, 200, 220), 'LA PLAYA')]
    for (x, y), c, _ in zones: cv2.circle(m, (x, y), 230, c, -1, cv2.LINE_AA)
    cv2.polylines(m, [np.array([(300, 300), (700, 900), (900, 1200), (1300, 1900)], np.int32)], False, (150, 110, 60), 34, cv2.LINE_AA)
    for k in range(-1800, 1800, 110):
        cv2.line(m, (k + 1024, 0), (k + 1024 + 600, MAPN), (215, 215, 210), 9, cv2.LINE_AA)
        cv2.line(m, (0, k + 1024), (MAPN, k + 1024 - 300), (215, 215, 210), 9, cv2.LINE_AA)
    land = np.zeros((MAPN, MAPN), np.uint8); cv2.fillPoly(land, [pts], 255); cv2.circle(land, (1700, 1700), 160, 255, -1)
    land = cv2.dilate(land, None)
    sea = m.copy(); sea[:] = (125, 85, 45)
    m = np.where(land[:, :, None] > 0, m, sea)
    cv2.polylines(m, [np.array([(250, 1100), (800, 1000), (1300, 1050), (1900, 900)], np.int32)], False, (60, 60, 60), 22, cv2.LINE_AA)
    cv2.polylines(m, [np.array([(250, 1100), (800, 1000), (1300, 1050), (1900, 900)], np.int32)], False, (40, 200, 240), 4, cv2.LINE_AA)
    for (x, y), c, name in (zones if labels else []):
        blit(m, txt(name, F_ANTON, 110, (255, 255, 255), 8, (0, 0, 0)), x, y - 120, anchor='c')
    return m

# ---------------------------------------------------------------- HUD
def weapon_icon(img, cx, cy, kind, s=1.0):
    cv2.circle(img, (cx, cy), int(78 * s), (0, 0, 0), -1, cv2.LINE_AA)
    cv2.circle(img, (cx, cy), int(72 * s), (235, 235, 235), -1, cv2.LINE_AA)
    k = (40, 40, 40)
    P = lambda x, y: (cx + x * s, cy + y * s)
    if kind == 'puño':
        cv2.rectangle(img, tuple(map(int, P(-34, -22))), tuple(map(int, P(30, 30))), k, -1)
        for i in range(4): cv2.circle(img, tuple(map(int, P(-24 + i * 17, -24))), int(10 * s), k, -1, cv2.LINE_AA)
        cv2.ellipse(img, tuple(map(int, P(-4, 8))), (int(30 * s), int(9 * s)), -10, 0, 360, (235, 235, 235), 3, cv2.LINE_AA)
    elif kind == 'pistola':
        poly(img, [P(-48, -22), P(42, -22), P(42, -4), P(-10, -4), P(-6, 34), P(-30, 34), P(-36, -4), P(-48, -4)], k)
    elif kind == 'rifle':
        poly(img, [P(-62, -10), P(-20, -16), P(50, -16), P(58, -10), P(50, -4), P(10, -4), P(16, 24), P(4, 26),
                   P(-6, -4), P(-24, -4), P(-28, 14), P(-44, 14), P(-40, -2), P(-62, 2)], k)
        cv2.line(img, tuple(map(int, P(40, -14))), tuple(map(int, P(62, -14))), k, max(1, int(4 * s)))

def hud_state(t):
    # estrellas
    st = 0
    for t0, v in [(17.7, 1), (19.6, 2), (48.6, 3), (68.6, 4), (81.3, 5), (83.6, 6)]:
        if t >= t0: st = v
    if t >= 114.5: st = max(0, 6 - int((t - 114.5) / 0.6) - 1)
    last_change = max([c for c in [17.7, 19.6, 48.6, 68.6, 81.3, 83.6] if c <= t] + [-9])
    blink = (t - last_change) < 2.0 or (83.6 <= t < 93.4)
    # dinero
    if t < 25.6: money = 4200 + int(t * 37)
    elif t < 39.6: money = int(5130 + (250000 - 5130) * ease((t - 25.6) / 14))
    elif t < 63: money = 250000
    elif t < 73.7:
        steps = sum(1 for c in [64.0, 65.5, 67.1, 68.6, 70.8, 72.1] if t >= c)
        money = 250000 - steps * 26500
    elif t < 125: money = 91000 + int(max(0, t - 83.6) * 1500)
    else: money = 91000 + 59400 + int(1000000 * ease((t - 125.5) / 2.5))
    # arma
    wp = 'puño'
    for t0, v in [(17.7, 'pistola'), (25.6, 'puño'), (48.6, 'pistola'), (68.6, 'rifle'), (70.8, 'pistola'),
                  (82.0, 'rifle'), (125.0, 'puño')]:
        if t >= t0: wp = v
    # vida / blindaje
    hp = 1.0
    if 40 <= t < 51.7: hp = 0.75
    if 78.7 <= t < 83.6: hp = 0.55
    if 83.6 <= t < 88: hp = 0.55 + 0.45 * (t - 83.6) / 4.4
    if 118.8 <= t < 125: hp = max(0.12, 1 - (t - 118.8) / 4)
    ar = 0.0 if t < 68.6 else 1.0
    return st, blink, money, wp, hp, ar

def hud(img, t):
    st, blink, money, wp, hp, ar = hud_state(t)
    R = 1870
    clock = 18 * 60 + 30 + int(t)
    blit(img, txt(f'{clock // 60:02d}:{clock % 60:02d}', F_ANTON, 64, (240, 240, 240), 5), R, 18, anchor='tr')
    # barras
    bx0, bw = 1510, R - 1510
    if ar > 0:
        cv2.rectangle(img, (bx0 - 4, 104), (R + 4, 132), (0, 0, 0), -1)
        cv2.rectangle(img, (bx0, 108), (R, 128), (90, 90, 90), -1)
        cv2.rectangle(img, (bx0, 108), (bx0 + int(bw * ar), 128), (225, 225, 225), -1)
    flash_low = hp < 0.3 and int(t * 4) % 2 == 0
    cv2.rectangle(img, (bx0 - 4, 142), (R + 4, 172), (0, 0, 0), -1)
    cv2.rectangle(img, (bx0, 146), (R, 168), (20, 20, 90), -1)
    if not flash_low: cv2.rectangle(img, (bx0, 146), (bx0 + int(bw * hp), 168), (40, 40, 200), -1)
    blit(img, txt(f'${money:08d}', F_ANTON, 78, (60, 150, 55), 6), R, 180, anchor='tr')
    weapon_icon(img, 1400, 150, wp)
    # estrellas (6)
    for i in range(6):
        cx = R - 30 - i * 62; cy = 320
        lit = (5 - i) < st
        poly(img, star_pts(cx, cy, 30), (0, 0, 0))
        if lit and not (blink and int(t * 6) % 2 == 0):
            poly(img, star_pts(cx, cy, 25), (40, 190, 235))
        elif not lit:
            poly(img, star_pts(cx, cy, 25), (70, 70, 70))
        else:
            poly(img, star_pts(cx, cy, 25), (150, 150, 150))

def radar(img, t, alpha=1.0):
    M_ = layer('map_r', lambda: L_map(False))
    cx, cy, RR = 210, 860, 165
    px = 1024 + 500 * math.sin(t * 0.07); py = 1024 + 420 * math.cos(t * 0.05)
    heading = math.degrees(math.sin(t * 0.3) * 0.8)
    z = 0.75
    sz = int(2 * RR)
    A = cv2.getRotationMatrix2D((px, py), heading, z)
    A[0, 2] += RR - px; A[1, 2] += RR - py
    crop = cv2.warpAffine(M_, A, (sz, sz), borderValue=(125, 85, 45))
    mask = np.zeros((sz, sz), np.float32); cv2.circle(mask, (RR, RR), RR - 2, 1.0, -1, cv2.LINE_AA)
    x0, y0 = cx - RR, cy - RR
    reg = img[y0:y0 + sz, x0:x0 + sz].astype(np.float32)
    a = mask[:, :, None] * alpha
    img[y0:y0 + sz, x0:x0 + sz] = (reg * (1 - a) + crop * a).astype(np.uint8)
    cv2.circle(img, (cx, cy), RR, (0, 0, 0), 10, cv2.LINE_AA)
    poly(img, [(cx, cy - 18), (cx + 12, cy + 14), (cx, cy + 6), (cx - 12, cy + 14)], (255, 255, 255))
    nx = cx + RR * math.sin(math.radians(-heading)); ny = cy - RR * math.cos(math.radians(-heading))
    cv2.circle(img, (int(nx), int(ny)), 20, (0, 0, 0), -1, cv2.LINE_AA)
    blit(img, txt('N', F_ANTON, 28, (255, 255, 255)), int(nx), int(ny), anchor='c')
    # objetivo parpadeante
    if int(t * 3) % 2 == 0:
        cv2.circle(img, (cx + 90, cy - 70), 10, (40, 40, 230), -1, cv2.LINE_AA)

SKIP_SUB = {'(beat)', '(el beat se corta)', '(beat final, fundido a negro)'}
def subtitle(img, t):
    for L in LYR:
        if L['inicio'] <= t < L['fin'] + 0.15 and L['texto'] not in SKIP_SUB:
            s = L['texto'].replace(' (grito)', '')
            spr = txt(s, F_ARCH, 54, (235, 235, 235), 5, (0, 0, 0))
            blit(img, spr, W // 2 + 80, 1035, anchor='bc')
            return

# ---------------------------------------------------------------- escenas
def big_text(img, s, t, t0, size=170, col=(60, 60, 255), y=430, font=F_ANTON, shake=10):
    u = t - t0
    if u < 0: return
    sc = 1 + 0.6 * math.exp(-u * 8)
    spr = scale_spr(txt(s, font, size, col, 10, (0, 0, 0)), sc)
    dx = math.sin(t * 90) * shake * math.exp(-u * 3); dy = math.cos(t * 77) * shake * math.exp(-u * 3)
    blit(img, spr, W // 2 + dx, y + dy, anchor='c')

def lanterns(img, t):
    g = np.zeros_like(img)
    for row, (y0, sag, n) in enumerate([(120, 80, 7), (260, 60, 6)]):
        for i in range(n):
            u = (i + 0.5) / n
            x = int(u * W); y = int(y0 + sag * 4 * u * (1 - u) + 8 * math.sin(t * 2 + i))
            sw = 6 * math.sin(t * 2.2 + i * 0.7)
            cv2.line(img, (x, y - 40), (int(x + sw), y), (20, 20, 20), 2, cv2.LINE_AA)
            cv2.ellipse(img, (int(x + sw), y + 34), (42, 34), 0, 0, 360, (40, 40, 225), -1, cv2.LINE_AA)
            cv2.rectangle(img, (int(x + sw) - 20, y), (int(x + sw) + 20, y + 6), (40, 180, 230), -1)
            cv2.rectangle(img, (int(x + sw) - 20, y + 62), (int(x + sw) + 20, y + 68), (40, 180, 230), -1)
            cv2.circle(g, (int(x + sw), y + 34), 40, (30, 60, 200), -1)
    return glow_add(img, g, 50, 1.3)

def court_scene(t, night, guy_x=960, ball=True, s=0.9, arm_up=False):
    img, _, _ = layer('court_n' if night else 'court_d', lambda: L_court(night))
    img = img.copy()
    gy = 1040
    tip = guy(img, guy_x, gy, s, t, hood=(40, 40, 40) if night else (40, 40, 160), arm_up=arm_up)
    if arm_up: smoke(img, t, tip[0], tip[1], s)
    if ball:
        ph = beat_phase(t)
        by = gy - 40 - (1 - abs(1 - 2 * ph)) * 0 - (abs(math.cos(math.pi * ph))) * 200 * s
        bx = guy_x + 150 * s
        cv2.circle(img, (int(bx), int(by)), int(32 * s), (30, 110, 235), -1, cv2.LINE_AA)
        cv2.circle(img, (int(bx), int(by)), int(32 * s), (20, 40, 80), 3, cv2.LINE_AA)
        cv2.line(img, (int(bx - 32 * s), int(by)), (int(bx + 32 * s), int(by)), (20, 40, 80), 3, cv2.LINE_AA)
    return img

def coro(t, t0, variant):
    u = t - t0
    if u < 1.32:  # Prendiendo un blunt
        if variant == 0:
            img = layer('sunset', L_sunset).copy()
            tip = guy(img, 960, 1060, 0.95, t)
            smoke(img, t, tip[0], tip[1], 1.0)
        else:
            img = court_scene(t, variant == 1, ball=False, arm_up=True)
        return img
    if u < 6.29:  # Japón -> switch en On
        lit, off = layer('tokyo', L_tokyo)
        on_t = 5.15
        if u < 4.33: a = 1.0
        elif u < on_t: a = 0.0 if int(u * 14) % 3 else 0.6
        else: a = 1.0
        img = cv2.addWeighted(lit, a, off, 1 - a, 0) if a < 1 else lit.copy()
        if u < 1.7:  # transición de humo
            wipe = ease((u - 1.32) / 0.38)
            m = np.zeros((H, W), np.uint8)
            cv2.circle(m, (960, 540), int(1200 * (1 - wipe)), 255, -1)
            m = cv2.GaussianBlur(m, (0, 0), 30)
            alpha_fill(img, m, (215, 215, 220))
        guy(img, 960, 1070, 0.8, t, hood=(40, 40, 40), arm_up=True)
        if 4.33 <= u < 5.8:
            big_text(img, 'ON', t, t0 + on_t, 260, (80, 255, 120))
        return img
    if u < 7.64:  # 4real / soda y lean
        lit, _ = layer('tokyo', L_tokyo)
        img = lit.copy()
        tint = np.full_like(img, (160, 30, 120))
        img = cv2.addWeighted(img, 0.7, tint, 0.45, 0)
        if u < 6.69: big_text(img, '4REAL', t, t0 + 6.29, 220, (255, 255, 255))
        else:
            cx, cy = 960, 620
            k = 0.5 + 0.5 * math.sin(t * 6)
            cv2.ellipse(img, (cx, cy + 150), (95, 22), 0, 0, 360, (40, 20, 40), -1, cv2.LINE_AA)
            poly(img, [(cx - 90, cy - 150), (cx + 90, cy - 150), (cx + 70, cy + 150), (cx - 70, cy + 150)], (235, 235, 245))
            poly(img, [(cx - 80, cy - 30 - 10 * k), (cx + 80, cy - 30 + 10 * k), (cx + 70, cy + 145), (cx - 70, cy + 145)], (170, 40, 140))
        return img
    if u < 8.82:  # Pekín
        img = layer('pekin', L_pekin).copy()
        img = lanterns(img, t)
        guy(img, 700, 1060, 0.7, t, hood=(30, 30, 140), arm_up=True)
        return img
    img = layer('burger', L_burger).copy()  # ustedes en burger kin
    r = rng(int(t * 30))
    for _ in range(140):
        x = int(r.integers(0, W)); y = int(r.integers(0, H))
        cv2.line(img, (x, y), (x - 8, y + 40), (170, 170, 175), 2)
    if int(t * 10) % 4 == 0:
        cv2.rectangle(img, (560, 160), (1360, 280), (80, 80, 80), -1)
    return img

def v1(t):
    if t < 17.7:  # muelle, agua
        img = layer('dock', L_dock).copy()
        for i in range(14):
            y = 600 + i * 34
            pts = [(x, int(y + 6 * math.sin(x / 70 + t * 2 + i))) for x in range(0, W + 40, 40)]
            cv2.polylines(img, [np.array(pts, np.int32)], False, (110, 70, 40), 2, cv2.LINE_AA)
        if t > 15.5:
            r = rng(3)
            for k in range(40):
                bx = 960 + r.normal(0, 160); sp = r.uniform(80, 200)
                by = H - ((t - 15.5) * sp + r.uniform(0, 400)) % 520
                cv2.circle(img, (int(bx), int(by)), int(r.uniform(4, 14)), (220, 200, 170), 2, cv2.LINE_AA)
        return img
    if t < 22.7:  # el coche
        img = layer('hw', L_highway).copy()
        sp = 1400
        for k in range(8):
            x = int((k * 300 - t * sp) % (W + 300)) - 150
            cv2.line(img, (x, 600), (x, 820), (60, 60, 60), 10)
            cv2.line(img, (x, 600), (x + 70, 600), (60, 60, 60), 8)
            cv2.circle(img, (x + 70, 606), 14, (140, 230, 255), -1, cv2.LINE_AA)
        for k in range(12):
            x = int((k * 180 - t * sp * 1.3) % (W + 180)) - 90
            cv2.rectangle(img, (x, 900), (x + 90, 912), (200, 200, 200), -1)
        bounce = 4 * math.sin(t * 20)
        cx, cy = 900, int(850 + bounce)
        body = (40, 40, 40)
        poly(img, [(cx - 330, cy), (cx - 320, cy - 80), (cx - 160, cy - 100), (cx - 80, cy - 180), (cx + 150, cy - 180),
                   (cx + 240, cy - 100), (cx + 330, cy - 80), (cx + 340, cy)], body)
        poly(img, [(cx - 60, cy - 165), (cx + 30, cy - 165), (cx + 30, cy - 105), (cx - 130, cy - 105)], (90, 70, 60))
        poly(img, [(cx + 45, cy - 165), (cx + 140, cy - 165), (cx + 210, cy - 105), (cx + 45, cy - 105)], (90, 70, 60))
        cv2.rectangle(img, (cx + 315, cy - 70), (cx + 340, cy - 45), (150, 230, 255), -1)
        cv2.rectangle(img, (cx - 330, cy - 70), (cx - 315, cy - 45), (40, 40, 220), -1)
        for wx in (cx - 210, cx + 210):
            cv2.circle(img, (wx, cy), 62, (15, 15, 15), -1, cv2.LINE_AA)
            cv2.circle(img, (wx, cy), 34, (170, 170, 170), -1, cv2.LINE_AA)
            a0 = -t * 25
            for j in range(5):
                a = a0 + j * 2 * math.pi / 5
                cv2.line(img, (wx, cy), (int(wx + 30 * math.cos(a)), int(cy + 30 * math.sin(a))), (60, 60, 60), 5, cv2.LINE_AA)
        if 17.7 <= t < 20.2:  # fogonazos
            if beat_phase(t * 2) < 0.35:
                fx, fy = cx - 120, cy - 140
                poly(img, star_pts(fx - 40, fy, 60, 22, 7), (120, 230, 255))
                poly(img, star_pts(fx - 40, fy, 30, 12, 7), (255, 255, 255))
        if t > 19.6:
            k = int(t * 5) % 2
            g = np.zeros_like(img)
            cv2.circle(g, (1750, 700), 90, (255, 60, 40) if k else (40, 40, 255), -1)
            img = glow_add(img, g, 60, 1.2)
        return img
    # zapatillas manchadas
    img = vgrad((25, 15, 15), (10, 5, 5))
    g = np.zeros_like(img); cv2.ellipse(g, (960, 600), (600, 250), 0, 0, 360, (90, 80, 80), -1)
    img = glow_add(img, g, 80, 1.0)
    s = 1.0 + 0.04 * kick_pulse(t)
    cx, cy = 960, 640
    P = lambda x, y: (cx + x * s, cy + y * s)
    poly(img, [P(-420, 80), P(420, 80), P(430, 130), P(-430, 130)], (235, 235, 235))
    poly(img, [P(-400, 80), P(-380, -60), P(-200, -150), P(-60, -170), P(80, -60), P(400, -10), P(420, 80)], (30, 30, 30))
    poly(img, [P(-200, -150), P(-60, -170), P(-20, -100), P(-180, -60)], (200, 200, 200))
    for i in range(5):
        cv2.line(img, tuple(map(int, P(-150 + i * 40, -130 + i * 15))), tuple(map(int, P(-100 + i * 40, -150 + i * 15))), (230, 230, 230), 6, cv2.LINE_AA)
    r = rng(8)
    nsp = 0
    if t >= 22.7: nsp = 6
    if t >= 24.3: nsp = 14
    for k in range(nsp):
        x, y = r.normal(0, 260), r.normal(0, 70)
        rr = r.uniform(18, 50)
        cv2.circle(img, tuple(map(int, P(x, y))), int(rr * s), (20, 20, 170), -1, cv2.LINE_AA)
        for j in range(5):
            a = r.uniform(0, 6.28); d = rr * r.uniform(1.2, 2.2)
            cv2.circle(img, tuple(map(int, P(x + math.cos(a) * d, y + math.sin(a) * d))), int(rr * 0.25 * s), (20, 20, 170), -1, cv2.LINE_AA)
    return img

def v2(t):
    img = layer('pent', L_penthouse).copy()
    guy(img, 960, 1000, 0.75, t, hood=(40, 40, 40), arm_up=True, sit=True)
    smoke(img, t, 1040, 640, 1.2, n=60, col=(200, 120, 220), strength=0.65, spread=1.6)
    if t >= 29.9 and t < 31.5:
        big_text(img, 'TUMBADA', t, 29.9, 180, (255, 255, 255), y=300)
    if t >= 36.7:  # hechizaos
        u = t - 36.7
        q = np.zeros((H // 4, W // 4), np.uint8)
        for k in range(14):
            r_ = int((k * 40 + u * 220) % 560)
            cv2.circle(q, (W // 8, H // 8), r_ // 2, 255 if k % 2 else 0, 8)
        q = cv2.resize(q, (W, H)); q = (q.astype(np.float32) * min(1, u / 0.6) * 0.45).astype(np.uint8)
        alpha_fill(img, q, (255, 80, 200))
    return img

def puente(t):
    img = layer('horror', L_horror).copy()
    fog = layer('fog', lambda: cv2.GaussianBlur((rng(4).random((H // 8, W // 4)) * 255).astype(np.uint8), (0, 0), 6))
    sh = int(t * 40) % (W // 4)
    f = np.roll(fog, -sh, axis=1)
    f = cv2.resize(f, (W, H // 2))
    m = np.zeros((H, W), np.uint8); m[H // 2:] = (f.astype(np.float32) * 0.55).astype(np.uint8)
    alpha_fill(img, m, (120, 110, 110))
    guy(img, 960, 1070, 0.75, t, hood=(30, 30, 30), arm_up=False)
    if 43.3 <= t < 44.3: big_text(img, 'VIERNES 13', t, 43.3, 200, (30, 30, 230), y=380)
    if 44.3 <= t < 45.9:
        u = t - 44.3
        cx, cy = 960, 960
        for k in range(3):
            cv2.ellipse(img, (cx, cy), (int(380 - k * 60), int(90 - k * 14)), 0, 0, 360, (40, 40, 255), 4, cv2.LINE_AA)
        for j in range(12):
            a = j * math.pi / 6 + u * 2
            cv2.line(img, (int(cx + 300 * math.cos(a)), int(cy + 70 * math.sin(a))),
                     (int(cx + 380 * math.cos(a)), int(cy + 90 * math.sin(a))), (80, 80, 255), 4, cv2.LINE_AA)
    # relámpagos con los golpes fuertes
    p = kick_pulse(t, 0.08)
    i = np.searchsorted(KICKS, t) - 1
    if i >= 0 and i % 4 == 0 and p > 0.05:
        img = cv2.addWeighted(img, 1, np.full_like(img, 255), 0.55 * p, 0)
    return img

def mapa(t):
    M_ = layer('map', L_map)
    u = t - 61.4
    z = 0.48 + 0.05 * u
    A = cv2.getRotationMatrix2D((1024, 1024), 0, z)
    A[0, 2] += 960 - 1024; A[1, 2] += 560 - 1024
    img = cv2.warpAffine(M_, A, (W, H), borderValue=(125, 85, 45))
    # ruta
    route = [(1000, 1050), (700, 650), (1350, 700), (1380, 1350), (650, 1350), (1000, 1050)]
    pts = [(A[0, 0] * x + A[0, 2], A[1, 1] * y + A[1, 2]) for x, y in route]
    for k in range(len(pts) - 1):
        cv2.line(img, tuple(map(int, pts[k])), tuple(map(int, pts[k + 1])), (40, 220, 250), 8, cv2.LINE_AA)
    if int(t * 4) % 2 == 0:
        x, y = pts[0]
        poly(img, [(x, y - 30), (x + 20, y + 20), (x, y + 8), (x - 20, y + 20)], (255, 255, 255))
    cv2.rectangle(img, (0, 0), (W, 110), (0, 0, 0), -1)
    cv2.rectangle(img, (0, H - 90), (W, H), (0, 0, 0), -1)
    blit(img, txt('MAPA', F_ANTON, 80, (230, 230, 230)), 80, 12)
    blit(img, txt('PAUSA', F_ANTON, 60, (40, 190, 235)), W - 80, 24, anchor='tr')
    blit(img, txt('FLECHA: TÚ     PUNTO: OBJETIVO     AMARILLO: RUTA', F_ARCH, 34, (200, 200, 200)), W // 2, H - 70, anchor='tc')
    return img

def v3(t):
    img = court_scene(t, False)
    if 66.0 <= t < 68.6:  # las retro
        for k in range(3):
            x = 560 + k * 400; y = int(300 + 30 * math.sin(t * 3 + k))
            cols = [(40, 40, 200), (230, 230, 230), (200, 120, 40)][k]
            poly(img, [(x - 120, y + 30), (x + 120, y + 30), (x + 122, y + 46), (x - 124, y + 46)], (240, 240, 240))
            poly(img, [(x - 115, y + 30), (x - 108, y - 20), (x - 55, y - 50), (x - 15, y - 55), (x + 25, y - 20),
                       (x + 115, y - 3), (x + 120, y + 30)], cols)
            blit(img, txt(f'${(k + 2) * 250}', F_ANTON, 40, (60, 150, 55), 4), x, y + 80, anchor='c')
    if 68.6 <= t < 70.8:
        for k, kind in enumerate(['rifle', 'pistola', 'rifle']):
            weapon_icon(img, 560 + k * 400, 400, kind, 1.6)
        cv2.rectangle(img, (560 + 400 * (int(t * 3) % 3) - 140, 260), (560 + 400 * (int(t * 3) % 3) + 140, 540), (40, 220, 250), 6)
    return img

def v4(t):
    img = layer('castle', L_castle).copy()
    # antorchas
    for cx in (220, 1700):
        cv2.rectangle(img, (cx - 12, 420), (cx + 12, 520), (30, 50, 70), -1)
        fl = 1 + 0.25 * math.sin(t * 23 + cx)
        poly(img, [(cx - 30, 420), (cx, int(420 - 90 * fl)), (cx + 30, 420)], (30, 140, 255))
        poly(img, [(cx - 15, 420), (cx, int(420 - 50 * fl)), (cx + 15, 420)], (120, 230, 255))
    g = np.zeros_like(img)
    for cx in (220, 1700): cv2.circle(g, (cx, 380), 90, (20, 90, 180), -1)
    img = glow_add(img, g, 70, 1.2)
    # poste de barbero
    px, top, bot = 1300, 300, 700
    pole = np.full((bot - top, 80, 3), 240, np.uint8)
    off = (t * 120) % 80
    for k in range(-2, 8):
        y = k * 80 + off
        poly(pole, [(0, y), (80, y - 50), (80, y - 20), (0, y + 30)], (40, 40, 210))
    img[top:bot, px - 40:px + 40] = pole
    cv2.rectangle(img, (px - 48, top - 24), (px + 48, top), (40, 160, 200), -1)
    cv2.rectangle(img, (px - 48, bot), (px + 48, bot + 24), (40, 160, 200), -1)
    guy(img, 960, 1060, 0.7, t, arm_up=False)
    if t >= 78.7:  # viñeta roja
        p = 0.5 + 0.5 * math.sin(t * 8)
        v = layer('vign', lambda: (255 * np.clip((np.hypot(*np.mgrid[-1:1:H * 1j, -1:1:W * 1j]) - 0.6) * 1.5, 0, 1)).astype(np.uint8))
        alpha_fill(img, (v.astype(np.float32) * (0.5 + 0.3 * p)).astype(np.uint8), (0, 0, 200))
    if t >= 82.0: big_text(img, '¡BANG!', t, 82.0, 200, (40, 200, 255), y=300)
    return img

def outro(t):
    if t < 105.0:
        img = court_scene(t, True, guy_x=1180, ball=False)
        k = int(t * 5) % 2
        g = np.zeros_like(img)
        cv2.circle(g, (200, 800), 160, (255, 60, 40) if k else (40, 40, 255), -1)
        cv2.circle(g, (1750, 820), 140, (40, 40, 255) if k else (255, 60, 40), -1)
        img = glow_add(img, g, 90, 1.0)
        if 95.3 <= t < 98.5:  # zoom al graffiti WHO IS THIS?
            u = ease((t - 95.3) / 0.5)
            z = 1 + 1.6 * u
            A = cv2.getRotationMatrix2D((410, 470), 0, z); A[0, 2] += (960 - 410) * u; A[1, 2] += (540 - 470) * u
            img = cv2.warpAffine(img, A, (W, H))
        return img
    if t < 118.7:  # libreta
        img = layer('note', L_notebook).copy()
        lines = [L for L in LYR if L['seccion'] == 'Outro' and 96.0 < L['inicio'] < 118.7]
        y = 430
        for L in lines:
            if t < L['inicio']: break
            s = L['texto']; frac = clamp((t - L['inicio']) / 1.2)
            spr = txt(s, F_COMIC, 70, (120, 40, 20))
            rgb, al = spr; w = int(rgb.shape[1] * frac)
            if w > 2: blit(img, (rgb[:, :w], al[:, :w]), 300, y - 60)
            y += 128
        if t >= 114.5:  # sirenas que se apagan
            a = clamp(1 - (t - 114.5) / 3)
            k = int(t * 5) % 2
            g = np.zeros_like(img); cv2.rectangle(g, (0, 0), (W, H), (120, 40, 20) if k else (20, 20, 140), -1)
            img = cv2.addWeighted(img, 1, g, 0.35 * a, 0)
        return img
    # sombras con ojos rojos
    u = t - 118.7
    img = vgrad((10, 5, 5), (2, 2, 2))
    if int(t * 7) % 5 == 0: img = cv2.addWeighted(img, 1, np.full_like(img, (0, 0, 60)), 1, 0)
    for k, x in enumerate((700, 1220)):
        s = 1.0 + 0.12 * u
        hgt = int(700 * s)
        cv2.ellipse(img, (x, H - 80), (int(150 * s), hgt), 0, 180, 360, (18, 14, 14), -1, cv2.LINE_AA)
        cv2.circle(img, (x, H - 80 - hgt + int(40 * s)), int(95 * s), (18, 14, 14), -1, cv2.LINE_AA)
        ey = H - 80 - hgt + int(40 * s)
        for dx in (-32, 32):
            cv2.circle(img, (int(x + dx * s), ey), int(11 * s), (30, 30, 255), -1, cv2.LINE_AA)
    g = np.zeros_like(img)
    for x in (700, 1220):
        ey = H - 80 - int(700 * (1 + .12 * u)) + int(40 * (1 + .12 * u))
        cv2.circle(g, (x, ey), 60, (0, 0, 200), -1)
    return glow_add(img, g, 30, 1.5)

def grito(t):
    u = t - 123.5
    img = outro(123.4)
    sh = int(30 * math.exp(-u * 1.5))
    dx, dy = int(math.sin(t * 97) * sh), int(math.cos(t * 83) * sh)
    img = np.roll(img, (dy, dx), (0, 1))
    b, g_, r = cv2.split(img)
    r = np.roll(r, 18, 1); b = np.roll(b, -18, 1)
    img = cv2.merge([b, g_, r])
    img = cv2.addWeighted(img, 1, np.full_like(img, (0, 0, 200)), 0.6 * math.exp(-u * 2), 0)
    big_text(img, 'AHHHHHH', t, 123.5, 260, (255, 255, 255), y=540, shake=40)
    if u > 1.1: img = (img.astype(np.float32) * clamp(1 - (u - 1.1) / 0.4)).astype(np.uint8)
    return img

def cierre(t):
    u = t - 125.0
    img = court_scene(t, False, guy_x=1150, ball=False, s=0.8)
    A = cv2.getRotationMatrix2D((1500, 600), 0, 1.08 + 0.03 * u)
    img = cv2.warpAffine(img, A, (W, H))
    if u > 0.6:
        big_text(img, 'MISIÓN SUPERADA', t, 125.6, 140, (40, 190, 235), y=110)
    if u > 1.3:
        blit(img, txt('+$1.000.000', F_ANTON, 90, (60, 150, 55), 7), W // 2, 190, anchor='tc')
    fade = clamp((u - 0.0) / 0.5) * clamp(1 - (t - 132.6) / 2.6)
    return (img.astype(np.float32) * fade).astype(np.uint8)

def intro(t):
    img = layer('sunset', L_sunset).copy()
    guy(img, 960, 1060, 0.95, 0)
    img = (img.astype(np.float32) * 0.85).astype(np.uint8)
    cv2.rectangle(img, (0, 0), (W, 90), (0, 0, 0), -1)
    cv2.rectangle(img, (0, H - 150), (W, H), (0, 0, 0), -1)
    blit(img, txt('CARGANDO...', F_ANTON, 56, (230, 230, 230)), W - 100, H - 125, anchor='tr')
    p = clamp(t / 3.1)
    cv2.rectangle(img, (100, H - 60), (W - 100, H - 36), (60, 60, 60), -1)
    cv2.rectangle(img, (100, H - 60), (100 + int((W - 200) * p), H - 36), (60, 150, 55), -1)
    if t < 0.5: img = (img.astype(np.float32) * (t / 0.5)).astype(np.uint8)
    return img

# ---------------------------------------------------------------- frame
def frame(t):
    seg = next(s for s in SEGS if s[0] <= t < s[1]) if t < DUR else SEGS[-1]
    a, b, name = seg
    if name == 'intro': img = intro(t)
    elif name == 'coro':
        var = {3.3: 0, 51.7: 1, 83.6: 2}[a]
        img = coro(t, a, var)
    else: img = globals()[name](t)
    # golpe de cámara con el bombo
    if name not in ('intro', 'mapa', 'cierre', 'grito'):
        z = 1 + 0.018 * kick_pulse(t)
        if z > 1.001:
            A = cv2.getRotationMatrix2D((W / 2, H / 2), 0, z)
            img = cv2.warpAffine(img, A, (W, H), borderMode=cv2.BORDER_REPLICATE)
    if 3.3 <= t < 123.5 and name != 'mapa':
        hud(img, t)
        if name in ('v1', 'v3', 'v4') or (name == 'coro' and a == 83.6) or (name == 'outro' and t < 105):
            radar(img, t)
    if name != 'mapa' and not (name == 'outro' and 105.0 <= t < 118.7):
        subtitle(img, t)
    return img

def render_seg(i):
    a, b, name = SEGS[i]
    f0, f1 = int(round(a * FPS)), min(NFR, int(round(b * FPS)))
    tmp = os.path.join(OUT, f'seg_{i:02d}.tmp.mp4'); dst = os.path.join(OUT, f'seg_{i:02d}.mp4')
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast',
                          '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for fi in range(f0, f1):
        p.stdin.write(frame(fi / FPS).tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, dst)
    print('ok', i, name, f1 - f0, flush=True)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'frames':
        for s in sys.argv[2:]:
            t = float(s); cv2.imwrite(os.path.join(OUT, f'f_{t:07.2f}.jpg'), frame(t), [cv2.IMWRITE_JPEG_QUALITY, 88])
    elif mode == 'seg':
        for s in sys.argv[2:]: render_seg(int(s))
