#!/usr/bin/env python3
"""Versión lyric video de SAMARROS (vertical 1080x1920, 30 fps).
Fondo: fotogramas del videoclip desenfocados. Letra palabra a palabra sincronizada."""
import json, re, math, os, sys, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
FR = '/home/claude/frames'
ANTON = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
ARCH = '/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf'
L = json.load(open(os.path.join(HERE, 'letra_sincronizada_v2.json')))
KICKS = np.load(os.path.join(HERE, 'kicks.npy'))
NF = 4063
CHORUS = [(4.5, 15.0), (53.2, 62.55), (83.92, 93.45)]
SECT = [(4.5, 15.0, 'ESTRIBILLO'), (18.2, 29.5, 'ESTROFA 1'), (29.5, 42.45, 'ESTROFA 2'), (42.45, 53.2, 'VIERNES 13'),
        (53.2, 62.55, 'ESTRIBILLO'), (62.55, 74.07, 'ESTROFA 3'), (74.07, 83.9, 'ESTROFA 4'), (83.9, 93.45, 'ESTRIBILLO'),
        (93.45, 123.95, 'OUTRO')]

def syl(w): return max(1, len(re.findall(r'[aeiouáéíóúy]+', w.lower())))

# --- palabras con su tiempo
lines = []
for i, x in enumerate(L):
    a = x['inicio']; nxt = L[i + 1]['inicio'] if i + 1 < len(L) else a + 1.5
    span = min(nxt - a, 4.0) * 0.88
    words = x['texto'].replace(' (grito)', '').split()
    tot = sum(syl(w) for w in words); t = a; ws = []
    for w in words:
        d = span * syl(w) / tot; ws.append((w, t)); t += d
    b = min(nxt, a + 4.5)
    if a < 15.0: b = min(b, 15.0)
    lines.append({'a': a, 'b': b, 'words': ws, 'sec': x['seccion']})

_c = {}
def spr(s, size, fill, stroke=10, sfill=(0, 0, 0), font=ANTON):
    k = (s, size, fill, stroke, sfill, font)
    if k in _c: return _c[k]
    f = ImageFont.truetype(font, size); bb = f.getbbox(s, stroke_width=stroke)
    w, h = bb[2] - bb[0] + 10, bb[3] - bb[1] + 10
    im = Image.new('RGBA', (w, h)); ImageDraw.Draw(im).text((-bb[0] + 5, -bb[1] + 5), s, font=f, fill=fill[::-1] + (255,), stroke_width=stroke, stroke_fill=sfill[::-1] + (255,))
    a = np.array(im); r = (np.ascontiguousarray(a[:, :, 2::-1]), a[:, :, 3:4].astype(np.float32) / 255)
    _c[k] = r; return r

def blit(img, sp, cx, cy, a=1.0, sc=1.0, rot=0.0):
    rgb, al = sp
    if sc != 1.0 or rot:
        h, w = rgb.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, sc)
        cs, sn = abs(M[0, 0]), abs(M[0, 1]); nw, nh = int(h * sn + w * cs) + 2, int(h * cs + w * sn) + 2
        M[0, 2] += nw / 2 - w / 2; M[1, 2] += nh / 2 - h / 2
        rgb = cv2.warpAffine(rgb, M, (nw, nh)); al = cv2.warpAffine(al[:, :, 0], M, (nw, nh))[:, :, None]
    h, w = rgb.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2)
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x0 >= x1 or y0 >= y1 or a <= 0: return
    s = rgb[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32); m = al[y0 - y:y1 - y, x0 - x:x1 - x] * a
    r = img[y0:y1, x0:x1].astype(np.float32); img[y0:y1, x0:x1] = (r + (s - r) * m).astype(np.uint8)

def kick(t, dec=.14):
    i = np.searchsorted(KICKS, t) - 1
    return 0. if i < 0 else math.exp(-(t - KICKS[i]) / dec)

def bg(fi, t, chorus):
    f = cv2.imread(os.path.join(FR, f'{fi:05d}.jpg'))
    sm = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    sm = cv2.GaussianBlur(sm, (0, 0), 5)
    b = cv2.resize(sm, (W, H), interpolation=cv2.INTER_LINEAR)
    k = .38 + .12 * kick(t)
    b = cv2.convertScaleAbs(b, alpha=k)
    if chorus:
        tint = np.zeros_like(b); tint[:] = (0, 0, 55); b = cv2.add(b, tint)
    return b

def layout(words, size, maxw=960):
    rows = [[]]; wid = 0
    for w in words:
        sp = spr(w.upper(), size, (255, 255, 255))
        ww = sp[0].shape[1] - 10
        if rows[-1] and wid + ww > maxw: rows.append([]); wid = 0
        rows[-1].append((w, ww)); wid += ww + 26
    return rows

def frame(fi):
    t = fi / FPS
    chorus = any(a <= t < b for a, b in CHORUS)
    img = bg(fi, t, chorus)
    # sección
    for a, b, name in SECT:
        if a <= t < b:
            al = min(1, (t - a) / .3) * min(1, (b - t) / .3)
            blit(img, spr(name, 60, (40, 190, 235) if not chorus else (60, 60, 255), 7), W // 2, 230, al)
    # línea activa
    cur = None
    for ln in lines:
        if ln['a'] <= t < ln['b']: cur = ln
    accent = (60, 60, 255) if chorus else (40, 200, 245)
    if cur:
        size = 128 if chorus else 112
        rows = layout([w for w, _ in cur['words']], size)
        times = dict()
        idx = 0; flat = []
        for r in rows:
            for w, ww in r: flat.append((w, ww, cur['words'][idx][1])); idx += 1
        y0 = 900 - (len(rows) - 1) * size * .6
        idx = 0
        z = 1 + .04 * kick(t)
        for ri, r in enumerate(rows):
            tw = sum(ww for _, ww in r) + 26 * (len(r) - 1); x = W / 2 - tw / 2
            for w, ww in r:
                wt = flat[idx][2]; idx += 1
                if t < wt - .02: x += ww + 26; continue
                u = t - wt
                nxt_t = flat[idx][2] if idx < len(flat) else cur['b']
                active = t < nxt_t
                sc = (1 + .45 * math.exp(-u * 14)) * z
                col = accent if active else (245, 245, 245)
                rot = (3 if (idx % 2) else -3) * math.exp(-u * 10)
                blit(img, spr(w.upper(), size, col), x + ww / 2, y0 + ri * size * 1.2, 1, sc, rot)
                x += ww + 26
        # siguiente línea en pequeño
        i = lines.index(cur)
        if i + 1 < len(lines) and lines[i + 1]['a'] - t < 3.5:
            nx = ' '.join(w for w, _ in lines[i + 1]['words']).upper()
            blit(img, spr(nx, 46, (150, 150, 150), 5, font=ARCH), W // 2, y0 + len(rows) * size * 1.2 + 90, .85)
    # intro, pausa y final
    if t < 4.5:
        a = min(1, t / .6)
        blit(img, spr('SAMARROS', 190, (40, 190, 235), 14), W // 2, 820, a, 1 + .05 * kick(t))
        if t > 1.2: blit(img, spr('WHO IS THIS?', 80, (255, 255, 120), 8), W // 2, 1000, min(1, (t - 1.2) / .4))
        if t > 2.2: blit(img, spr('VIDEO LYRICS', 54, (235, 235, 235), 6, font=ARCH), W // 2, 1130, min(1, (t - 2.2) / .4))
    elif 15.0 <= t < 18.2:
        blit(img, spr('SAMARROS', 150, (40, 190, 235), 12), W // 2, 900, 1, 1 + .06 * kick(t))
    elif t >= 125.3:
        a = min(1, (t - 125.3) / .5) * min(1, (135.4 - t) / 2.5)
        blit(img, spr('SAMARROS', 190, (40, 190, 235), 14), W // 2, 820, a)
        blit(img, spr('WHO IS THIS?', 80, (255, 255, 120), 8), W // 2, 1000, a)
        img = cv2.convertScaleAbs(img, alpha=max(0, min(1, (135.4 - t) / 2.5)))
    # marca de agua
    blit(img, spr('SAMARROS', 40, (230, 230, 230), 4), W - 150, H - 70, .5)
    return img

def render(a, b, out):
    tmp = out.replace('.mp4', '.tmp.mp4')
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for fi in range(a, b): p.stdin.write(frame(fi).tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, out)

if __name__ == '__main__':
    if sys.argv[1] == 'still':
        for s in sys.argv[2:]:
            cv2.imwrite(f'/home/claude/videoclip-animado/out/ly_{float(s):06.1f}.jpg', frame(int(float(s) * FPS)), [cv2.IMWRITE_JPEG_QUALITY, 85])
    else:
        render(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
