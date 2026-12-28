#!/usr/bin/env python3
"""Prepare footage PNGs for the AE native UI build.

Examples:
  # Rounded photo, with a baked-in overlay (e.g. rating pill) inpainted away
  python prepare_assets.py photo --src ref.png --box 398,217,929,840 --radius 58 \
      --inpaint-pill 776,253,894,305 --out assets/photo.png

  # Circular avatar from a region (output 2x size; scale down in AE so it stays sharp)
  python prepare_assets.py avatar --src ref.png --box 498,227,918,647 --size 256 --out assets/avatar.png

  # Rectangular overlays to remove instead of a pill: --inpaint-rect x0,y0,x1,y1 (repeatable)

Boxes are x0,y0,x1,y1 in source-image pixels. Requires pillow, numpy, opencv-python.
"""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw

SS = 4  # supersampling for smooth edges


def box(s):
    v = [int(float(p)) for p in s.split(",")]
    assert len(v) == 4, "box needs x0,y0,x1,y1"
    return v


def rounded_mask(w, h, r):
    m = Image.new("L", (w * SS, h * SS), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * SS - 1, h * SS - 1), radius=r * SS, fill=255)
    return m.resize((w, h), Image.LANCZOS)


def circle_mask(size):
    m = Image.new("L", (size * SS, size * SS), 0)
    ImageDraw.Draw(m).ellipse((0, 0, size * SS - 1, size * SS - 1), fill=255)
    return m.resize((size, size), Image.LANCZOS)


def cmd_photo(a):
    import cv2
    src = Image.open(a.src).convert("RGB")
    x0, y0, x1, y1 = a.box
    arr = np.array(src.crop((x0, y0, x1, y1)))
    mask = np.zeros(arr.shape[:2], np.uint8)
    pad = 4
    for px0, py0, px1, py1 in (a.inpaint_pill or []):
        px0 -= x0 + pad; px1 -= x0 - pad; py0 -= y0 + pad; py1 -= y0 - pad
        rad = (py1 - py0) // 2
        cv2.rectangle(mask, (px0 + rad, py0), (px1 - rad, py1), 255, -1)
        cv2.circle(mask, (px0 + rad, (py0 + py1) // 2), rad, 255, -1)
        cv2.circle(mask, (px1 - rad, (py0 + py1) // 2), rad, 255, -1)
    for rx0, ry0, rx1, ry1 in (a.inpaint_rect or []):
        cv2.rectangle(mask, (rx0 - x0 - pad, ry0 - y0 - pad), (rx1 - x0 + pad, ry1 - y0 + pad), 255, -1)
    if mask.any():
        arr = cv2.inpaint(arr, mask, 6, cv2.INPAINT_TELEA)
    im = Image.fromarray(arr).convert("RGBA")
    im.putalpha(rounded_mask(im.width, im.height, a.radius))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    im.save(a.out)
    print("saved", a.out, im.size)


def cmd_avatar(a):
    src = Image.open(a.src).convert("RGB")
    im = src.crop(tuple(a.box)).resize((a.size, a.size), Image.LANCZOS).convert("RGBA")
    im.putalpha(circle_mask(a.size))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    im.save(a.out)
    print("saved", a.out, im.size)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("photo")
    p.add_argument("--src", required=True); p.add_argument("--box", type=box, required=True)
    p.add_argument("--radius", type=int, default=0); p.add_argument("--out", required=True)
    p.add_argument("--inpaint-pill", type=box, action="append")
    p.add_argument("--inpaint-rect", type=box, action="append")
    p.set_defaults(fn=cmd_photo)
    q = sub.add_parser("avatar")
    q.add_argument("--src", required=True); q.add_argument("--box", type=box, required=True)
    q.add_argument("--size", type=int, default=256); q.add_argument("--out", required=True)
    q.set_defaults(fn=cmd_avatar)
    a = ap.parse_args(); a.fn(a)


if __name__ == "__main__":
    main()
