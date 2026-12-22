"""Render MiBrazada app icons (opcion 2) to PNG with Pillow.

Same geometry as docs/brand/mibrazada_opcion_2.svg (512 viewBox), drawn at 4x
and downsampled for smooth edges. Run from repo root:
    .\\venv\\Scripts\\python.exe tools/make_brand_icons.py
"""
import math
import os
import sys

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "frontend", "assets", "icons")
SIZES = [72, 96, 128, 144, 152, 192, 384, 512]
SS = 4  # supersample factor
NAVY = (15, 34, 51)
WHITE = (255, 255, 255)
CORAL = (255, 107, 74)
WAVE = (91, 192, 222)


def thick_polyline(draw, pts, width, color):
    r = width / 2
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        draw.line([(x1, y1), (x2, y2)], fill=color, width=int(round(width)))
    for x, y in pts:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=color)


def wave_points():
    # Path: M140 364 Q170 344 200 364 T260 364 T320 364 T372 364
    pts = []
    segments = [((140, 364), (170, 344), (200, 364)),
                ((200, 364), (230, 384), (260, 364)),
                ((260, 364), (290, 344), (320, 364)),
                ((320, 364), (346, 384), (372, 364))]
    for (x0, y0), (cx, cy), (x1, y1) in segments:
        for i in range(0, 21):
            t = i / 20
            x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
            y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
            pts.append((x, y))
    return pts


def render(size):
    S = size * SS
    k = S / 512.0
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([0, 0, S - 1, S - 1], radius=110 * k, fill=NAVY)

    def p(points):
        return [(x * k, y * k) for x, y in points]

    width = 34 * k
    thick_polyline(draw, p([(170, 196), (216, 256), (170, 316)]), width, WHITE)
    thick_polyline(draw, p([(236, 196), (282, 256), (236, 316)]), width, WHITE)
    thick_polyline(draw, p([(302, 196), (348, 256), (302, 316)]), width, CORAL)
    thick_polyline(draw, p(wave_points()), 12 * k, WAVE)

    return img.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for size in SIZES:
        path = os.path.join(OUT_DIR, f"icon-{size}.png")
        render(size).save(path, optimize=True)
        print("wrote", path)
    return 0


if __name__ == "__main__":
    sys.exit(main())
