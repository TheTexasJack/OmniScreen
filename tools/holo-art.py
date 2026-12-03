#!/usr/bin/env python3
"""Turn black-on-white line art into two masks for the Mission Map hologram.

Usage: python3 tools/holo-art.py <line-art.png> <out-prefix>
Writes <out-prefix>-lines.png (the ink as alpha) and <out-prefix>-hull.png (the filled silhouette as alpha),
both white, cropped to the drawing.  The TV colors them with CSS masks, so one file works with any skin.
Needs Pillow.  Only run when the art changes; the outputs are committed.
"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

src, prefix = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
gray = Image.alpha_composite(bg, im).convert('L')

ink = ImageOps.invert(gray)                       # dark lines become strong alpha
ink = ink.point(lambda v: 0 if v < 24 else min(255, int(v * 1.25)))
box = ink.point(lambda v: 255 if v > 40 else 0).getbbox()
pad = 6
box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
ink = ink.crop(box)

# Silhouette: everything not reachable from the border through blank paper.
solid = ink.point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(5))
flood = solid.convert('RGB')
ImageDraw.floodfill(flood, (0, 0), (255, 0, 0), thresh=10)
outside = flood.split()[0].point(lambda v: 255 if v == 255 else 0)
outside = ImageChops.subtract(outside, solid)     # red channel 255 where flooded or ink; drop the ink
hull = ImageOps.invert(outside).filter(ImageFilter.MinFilter(3))

def save(mask, path):
    out = Image.new('RGBA', mask.size, (255, 255, 255, 0))
    out.putalpha(mask)
    out.save(path, optimize=True)
    print(path, mask.size)

save(ink, prefix + '-lines.png')
save(hull, prefix + '-hull.png')
print('crop box in source pixels:', box)
