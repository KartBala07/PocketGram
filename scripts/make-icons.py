#!/usr/bin/env python3
"""Generate PocketGram icons (pure stdlib, no PIL needed)."""
import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
SS = 4  # supersampling


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, t):
    return tuple(lerp(c1[i], c2[i], t) for i in range(3))


def rounded_rect_sdf(px, py, cx, cy, hw, hh, r):
    qx = abs(px - cx) - hw + r
    qy = abs(py - cy) - hh + r
    ox = max(qx, 0.0)
    oy = max(qy, 0.0)
    return math.hypot(ox, oy) + min(max(qx, qy), 0.0) - r


def heart_inside(px, py, cx, cy, scale):
    x = (px - cx) / scale
    y = -(py - cy) / scale
    a = x * x + y * y - 1.0
    return a * a * a - x * x * y * y * y <= 0.0


def sample(x, y):
    """Return (r,g,b,a) in 0..1 for normalized coords x,y."""
    # outer rounded-square mask
    d = rounded_rect_sdf(x, y, 0.5, 0.5, 0.5, 0.5, 0.235)
    if d > 0:
        return (0, 0, 0, 0)

    # gradient + warm corner glow
    t = max(0.0, min(1.0, (x * 0.65 + y * 0.55)))
    col = mix((255, 45, 112), (122, 92, 255), t)
    glow = max(0.0, 1.0 - math.hypot(x - 0.18, y - 0.12) * 2.4)
    col = mix(col, (255, 150, 70), glow * 0.45)

    # subtle top sheen
    sheen = max(0.0, 1.0 - abs(y - 0.08) * 7.0) * 0.10
    col = mix(col, (255, 255, 255), sheen)

    # phone outline
    phone = rounded_rect_sdf(x, y, 0.5, 0.5, 0.205, 0.315, 0.105)
    width = 0.030
    if -width <= phone <= 0:
        return (1, 1, 1, 0.94)

    # screen area tint slightly darker for depth
    if phone < -width:
        col = mix(col, (20, 8, 34), 0.18)

    # heart inside screen
    if heart_inside(x, y, 0.5, 0.545, 0.115):
        return (1, 1, 1, 0.97)

    # speaker slit near the top of the phone
    if abs(y - 0.225) < 0.012 and abs(x - 0.5) < 0.055:
        return (1, 1, 1, 0.8)

    return (*[c / 255 for c in col], 1.0)


def render(size):
    rows = []
    for py in range(size):
        row = bytearray()
        for px in range(size):
            acc = [0.0, 0.0, 0.0, 0.0]
            for sy in range(SS):
                for sx in range(SS):
                    x = (px + (sx + 0.5) / SS) / size
                    y = (py + (sy + 0.5) / SS) / size
                    r, g, b, a = sample(x, y)
                    acc[0] += r * a
                    acc[1] += g * a
                    acc[2] += b * a
                    acc[3] += a
            n = SS * SS
            a = acc[3] / n
            if a <= 0.001:
                row += bytes((0, 0, 0, 0))
            else:
                row += bytes((
                    int(round(acc[0] / acc[3] * 255)),
                    int(round(acc[1] / acc[3] * 255)),
                    int(round(acc[2] / acc[3] * 255)),
                    int(round(a * 255)),
                ))
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    raw = b"".join(b"\x00" + r for r in rows)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for size in (16, 32, 48, 128):
        write_png(OUT / f"icon{size}.png", size, render(size))
        print("wrote", OUT / f"icon{size}.png")


if __name__ == "__main__":
    main()
