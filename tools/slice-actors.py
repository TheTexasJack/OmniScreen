#!/usr/bin/env python3
"""Turn an actor's art sheets into a cutout puppet for BOOTY OR BUST!

An actor arrives as sheets: one of loose body parts, one of heads (the same head with a different
face in each cell).  Every piece sits apart from its neighbors on a transparent background.  This
tool finds each piece by the empty space around it, lines the heads up with each other, packs
every piece into one image, and writes the puppet's hinge points for the show.

It reads   tools/actors/<actor>.json   which piece is which part, and where each part hinges
           <folder>/<sheet files>      the art sheets, as they came from the artist
It writes  assets/booty/actors/<actor>.webp   every piece, packed into one image
           js/booty-actors.js                 the puppet data the show loads (this actor's entry)

Usage:  python3 tools/slice-actors.py <actor> <folder with the sheets>
          [--pieces out.png]    also save each sheet with its pieces numbered and the hinge points marked
          [--preview out.png]   also save the puppet standing at rest, with its hinges marked

Needs Python 3 with Pillow.  Points in the actor file are sheet pixels, read straight off the sheet
in any image editor.
"""
import json, math, re, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ALPHA_MIN = 24       # a pixel fainter than this counts as empty space
MIN_AREA = 900       # px: anything smaller is a stray speck, not a piece
PAD = 8              # px of empty space around each piece in the packed image, so the small copies never bleed
ATLAS_WIDTH = 1400   # px: the packed image is at most this wide
SEARCH = 4           # px: how far a head may sit off its neighbors on the sheet and still be lined up
QUALITY = 92         # WebP quality of the packed image


def find_pieces(im, grow, speck=None):
    """Every separate piece on a sheet: its box in sheet pixels and its own image."""
    solid = im.getchannel('A').point(lambda v: 255 if v > ALPHA_MIN else 0)
    grown = solid.filter(ImageFilter.MaxFilter(2 * grow + 1)) if grow else solid   # loose bits stay with their part
    W, H = im.size
    data = grown.tobytes()
    parent = []

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    runs, prev = [], []
    for y in range(H):
        row = data[y * W:(y + 1) * W]
        cur = []
        x = row.find(b'\xff')
        while x >= 0:
            e = row.find(b'\x00', x)
            e = W if e < 0 else e
            lab = len(parent)
            parent.append(lab)
            for ps, pe, pl in prev:
                if ps < e and pe > x:
                    a, b = find(pl), find(lab)
                    parent[max(a, b)] = min(a, b)
            cur.append((x, e, lab))
            runs.append((y, x, e, lab))
            x = row.find(b'\xff', e)
        prev = cur
    groups = {}
    for y, s, e, lab in runs:
        groups.setdefault(find(lab), []).append((y, s, e))
    pieces = []
    for rs in groups.values():
        if sum(e - s for _, s, e in rs) < (MIN_AREA if speck is None else speck):
            continue
        x0, y0 = min(s for _, s, _ in rs), min(y for y, _, _ in rs)
        x1, y1 = max(e for _, _, e in rs), max(y for y, _, _ in rs) + 1
        mask = Image.new('L', (x1 - x0, y1 - y0), 0)
        d = ImageDraw.Draw(mask)
        for y, s, e in rs:
            d.line([(s - x0, y - y0), (e - 1 - x0, y - y0)], fill=255)
        img = Image.composite(im.crop((x0, y0, x1, y1)), Image.new('RGBA', mask.size, (0, 0, 0, 0)), mask)
        box = img.getbbox()   # trim the grown edge back to the art
        if not box:
            continue
        img = img.crop(box)
        pieces.append({'box': (x0 + box[0], y0 + box[1], x0 + box[2], y0 + box[3]), 'img': img})
    rows = sorted(pieces, key=lambda p: p['box'][1])
    if rows:   # reading order: top to bottom in rows, left to right in a row
        tall = sorted(p['box'][3] - p['box'][1] for p in rows)[len(rows) // 2]
        pieces = sorted(rows, key=lambda p: (round((p['box'][1] + p['box'][3]) / 2 / (tall * 0.6)), p['box'][0]))
    return pieces


def piece_at(pieces, pt, what):
    hits = [p for p in pieces if p['box'][0] <= pt[0] < p['box'][2] and p['box'][1] <= pt[1] < p['box'][3]]
    if not hits:
        sys.exit(f'slice-actors: no piece at sheet point {pt} for {what}.  Run with --pieces to see the sheet.')
    return min(hits, key=lambda p: (p['box'][2] - p['box'][0]) * (p['box'][3] - p['box'][1]))


def turn_image(img, turn):
    """The piece turned clockwise by any number of degrees, trimmed back to the art."""
    turn %= 360
    if turn == 0:
        return img, None
    if turn % 90 == 0:
        out = {90: img.transpose(Image.ROTATE_270), 180: img.transpose(Image.ROTATE_180), 270: img.transpose(Image.ROTATE_90)}[turn]
    else:   # colours are weighted by how solid they are while the piece turns, so the edges stay clean
        out = img.convert('RGBa').rotate(-turn, resample=Image.BICUBIC, expand=True).convert('RGBA')
    box = out.getbbox()
    return out.crop(box), (out.size, box[:2])


def turn_point(pt, size, turn, turned):
    """Where a point lands when its piece is turned clockwise by any number of degrees."""
    if not turned:
        return pt
    (x, y), (w, h), ((nw, nh), (cx, cy)) = pt, size, turned
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    dx, dy = x - w / 2, y - h / 2
    return (dx * c - dy * s + nw / 2 - cx, dx * s + dy * c + nh / 2 - cy)


def hang_turn(pivot, to):
    """Degrees clockwise that bring the point `to` straight under the pivot."""
    return round(90 - math.degrees(math.atan2(to[1] - pivot[1], to[0] - pivot[0])), 1) % 360


def line_up(heads, sheet_size):
    """Put every head in a cell of the same size, so that swapping faces never moves the helmet."""
    def solid(img):
        return img.getchannel('A').point(lambda v: 255 if v > 128 else 0).convert('1')

    first = heads[0]
    w0, h0 = first['img'].size
    base = Image.new('1', (w0 + 4 * SEARCH, h0 + 4 * SEARCH), 0)
    base.paste(solid(first['img']), (2 * SEARCH, 2 * SEARCH))
    for hd in heads:
        if hd is first:
            hd['off'] = (0, 0)
            continue
        m, best = solid(hd['img']), None
        for dy in range(-SEARCH, SEARCH + 1):
            for dx in range(-SEARCH, SEARCH + 1):
                trial = Image.new('1', base.size, 0)
                trial.paste(m, (2 * SEARCH + dx, 2 * SEARCH + dy))
                miss = ImageChops.logical_xor(base, trial).histogram()[255]
                if best is None or miss < best[0]:
                    best = (miss, dx, dy)
        hd['off'] = (best[1], best[2])
    left = min(h['off'][0] for h in heads)
    top = min(h['off'][1] for h in heads)
    right = max(h['off'][0] + h['img'].size[0] for h in heads)
    bottom = max(h['off'][1] + h['img'].size[1] for h in heads)
    cut = []
    for h in heads:   # a head cut off by the edge of the sheet: cut every head at the same line, so none of them pops
        x0, y0, x1, y1 = h['box']
        if x0 <= 0: left = max(left, h['off'][0]); cut.append('left')
        if y0 <= 0: top = max(top, h['off'][1]); cut.append('top')
        if x1 >= sheet_size[0]: right = min(right, h['off'][0] + h['img'].size[0]); cut.append('right')
        if y1 >= sheet_size[1]: bottom = min(bottom, h['off'][1] + h['img'].size[1]); cut.append('bottom')
    cells = []
    for h in heads:
        cell = Image.new('RGBA', (right - left, bottom - top), (0, 0, 0, 0))
        cell.paste(h['img'], (h['off'][0] - left, h['off'][1] - top))
        cells.append(cell)
    return cells, (left, top), sorted(set(cut))


def scaled(img, pts, k):
    if k == 1:
        return img, pts
    w, h = img.size
    nw, nh = max(1, round(w * k)), max(1, round(h * k))
    return img.resize((nw, nh), Image.LANCZOS), {n: (p[0] * nw / w, p[1] * nh / h) for n, p in pts.items()}


def pack(items):
    """Shelf packing: tallest first, left to right, a new shelf when the row is full."""
    x = y = PAD
    shelf = 0
    for it in sorted(items, key=lambda i: -i['img'].size[1]):
        w, h = it['img'].size
        if x + w + PAD > ATLAS_WIDTH and x > PAD:
            x, y, shelf = PAD, y + shelf + PAD, 0
        it['rect'] = [x, y, w, h]
        x += w + PAD
        shelf = max(shelf, h)
    width = max(i['rect'][0] + i['rect'][2] for i in items) + PAD
    atlas = Image.new('RGBA', (width, y + shelf + PAD), (0, 0, 0, 0))
    for it in items:
        atlas.paste(it['img'], tuple(it['rect'][:2]))
    return atlas


def r1(v):
    return round(v * 10) / 10


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    flags = {}
    argv = sys.argv[1:]
    for i, a in enumerate(argv):
        if a.startswith('--'):
            flags[a[2:]] = argv[i + 1]
            args.remove(argv[i + 1])
    if len(args) != 2:
        sys.exit(__doc__)
    actor, folder = args[0], Path(args[1])
    spec = json.loads((ROOT / 'tools' / 'actors' / f'{actor}.json').read_text())

    sheets, pieces = {}, {}
    for key, sh in spec['sheets'].items():
        sheets[key] = Image.open(folder / sh['file']).convert('RGBA')
        pieces[key] = find_pieces(sheets[key], sh.get('grow', 3), sh.get('speck', MIN_AREA))
        print(f"{key}: {sh['file']} {sheets[key].size[0]}x{sheets[key].size[1]}, {len(pieces[key])} pieces")

    items, parts, marks = [], {}, {k: [] for k in sheets}

    # The heads: one cell per face, all lined up on the first one.
    F = spec['faces']
    heads = pieces[F['sheet']]
    if len(heads) != len(F['names']):
        sys.exit(f"slice-actors: the {F['sheet']} sheet has {len(heads)} pieces, and the actor file names {len(F['names'])} faces.")
    cells, origin, cut = line_up(heads, sheets[F['sheet']].size)
    k = spec['sheets'][F['sheet']].get('scale', 1)
    first = heads[0]['box']
    neck = (F['pivot'][0] - first[0] - origin[0], F['pivot'][1] - first[1] - origin[1])
    marks[F['sheet']].append(('pivot', F['pivot'], 'head'))
    looks = {}
    for name, cell in zip(F['names'], cells):
        img, pts = scaled(cell, {'pivot': neck}, k)
        it = {'img': img, 'pivot': pts['pivot']}
        items.append(it)
        looks[name] = it
    parts['head'] = {'parent': F['parent'], 'joint': F['joint'], 'looks': looks, 'look': F['rest'], 'joints': {}}
    offs = sorted(set(h['off'] for h in heads))
    print(f"  heads: {cells[0].size[0]}x{cells[0].size[1]} each, lined up within {max(max(abs(o[0]), abs(o[1])) for o in offs)} px"
          + (f", cut at the sheet's {' and '.join(cut)} edge" if cut else ''))

    # The body parts.
    for name, P in spec['parts'].items():
        looks = {}
        for look, V in (P['looks'] if 'looks' in P else {'': P}).items():
            sheet = V.get('sheet', 'parts')
            pc = piece_at(pieces[sheet], V['at'], f'{name} {look}'.strip())
            x0, y0 = pc['box'][:2]
            pts = {'pivot': V['pivot']}
            pts.update({f'j:{j}': q for j, q in V.get('joints', {}).items()})
            turn = V.get('turn', 0)
            if 'hang' in V:   # hang: the joint, or the sheet point, that sits straight under the pivot when the part hangs at rest
                turn = hang_turn(V['pivot'], pts[f"j:{V['hang']}"] if isinstance(V['hang'], str) else V['hang'])
            for n, q in pts.items():
                marks[sheet].append(('pivot' if n == 'pivot' else 'joint', q, f'{name} {look}'.strip() if n == 'pivot' else n[2:]))
            src, local = pc['img'], {n: (q[0] - x0, q[1] - y0) for n, q in pts.items()}
            if V.get('flip'):   # flip: mirror the piece left to right (a boot drawn facing the wrong way)
                src, local = src.transpose(Image.FLIP_LEFT_RIGHT), {n: (src.size[0] - q[0], q[1]) for n, q in local.items()}
            img, turned = turn_image(src, turn)
            local = {n: turn_point(q, src.size, turn, turned) for n, q in local.items()}
            img, local = scaled(img, local, spec['sheets'][sheet].get('scale', 1) * V.get('size', 1))   # size: this piece alone, bigger or smaller
            it = {'img': img, 'pivot': local['pivot'], 'joints': {n[2:]: q for n, q in local.items() if n != 'pivot'}}
            items.append(it)
            looks[look] = it
        rest = P.get('rest', next(iter(looks)))
        parts[name] = {'parent': P.get('parent'), 'joint': P.get('joint'), 'looks': looks, 'look': rest, 'joints': looks[rest]['joints']}

    atlas = pack(items)

    # Where each part sits when every hinge is at rest: its pivot, in px from the root's pivot (y down).
    def place(name):
        P = parts[name]
        if 'pos' not in P:
            if not P['parent']:
                P['on'] = (0, 0)
                P['pos'] = (0, 0)
            else:
                par = parts[P['parent']]
                base = place(P['parent'])
                j, pv = par['joints'][P['joint']], par['looks'][par['look']]['pivot']
                P['on'] = (j[0] - pv[0], j[1] - pv[1])
                P['pos'] = (base[0] + P['on'][0], base[1] + P['on'][1])
        return P['pos']

    for name in parts:
        place(name)

    def box(name):   # the box a part covers at rest
        P = parts[name]
        it = P['looks'][P['look']]
        x, y = P['pos'][0] - it['pivot'][0], P['pos'][1] - it['pivot'][1]
        return x, y, x + it['img'].size[0], y + it['img'].size[1]

    boxes = [box(n) for n in spec['order']]
    ground = max(b[3] for b in boxes)
    top = min(b[1] for b in boxes)
    feet = [box(n)[3] for n in spec.get('feet', [])]
    if feet and max(feet) - min(feet) > 1.5:
        print(f"  note: the feet end {max(feet) - min(feet):.1f} px apart at rest; move an ankle point to level them")

    out_img = ROOT / 'assets' / 'booty' / 'actors' / f'{actor}.webp'
    out_img.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(out_img, 'WEBP', quality=QUALITY, method=6, exact=False)

    entry = {
        'name': spec['name'], 'image': f'assets/booty/actors/{actor}.webp', 'size': list(atlas.size),
        'tall': spec['tall'], 'height': r1(ground - top), 'stand': r1(ground), 'middle': spec.get('middle', 0.45),
        'order': spec['order'], 'faces': spec['faces']['names'], 'parts': {}
    }
    for name, P in parts.items():
        entry['parts'][name] = {
            'parent': P['parent'], 'on': [r1(P['on'][0]), r1(P['on'][1])], 'look': P['look'],
            'looks': {lk: {'rect': it['rect'], 'pivot': [r1(it['pivot'][0]), r1(it['pivot'][1])]} for lk, it in P['looks'].items()}
        }
        if P['joints']:
            entry['parts'][name]['joints'] = {j: [r1(q[0]), r1(q[1])] for j, q in P['joints'].items()}

    out_js = ROOT / 'js' / 'booty-actors.js'
    actors = {}
    if out_js.exists():
        m = re.search(r'OMS\.BOOTY_ACTORS = (\{.*\});\n', out_js.read_text(), re.S)
        if m:
            actors = json.loads(m.group(1))
    actors[actor] = entry
    body = json.dumps(actors, indent=1, sort_keys=True)
    body = re.sub(r'\[\s+([-\d.]+),\s+([-\d.]+)(?:,\s+([-\d.]+),\s+([-\d.]+))?\s+\]', lambda m: '[' + ', '.join(v for v in m.groups() if v is not None) + ']', body)
    out_js.write_text(
        '/* BOOTY OR BUST! cutout puppets: where each actor\'s parts sit in its packed image, and where they hinge.\n'
        '   Made by tools/slice-actors.py from tools/actors/<actor>.json.  Change the actor file and run the tool again:\n'
        '   edits made here are lost.  Distances are px in the packed image.  y points down. */\n'
        '(function (root) {\n  \'use strict\';\n  var OMS = root.OMS = root.OMS || {};\n'
        f'  OMS.BOOTY_ACTORS = {body};\n'
        '})(typeof window !== \'undefined\' ? window : globalThis);\n')
    kb = out_img.stat().st_size / 1024
    print(f"  wrote {out_img.relative_to(ROOT)} ({atlas.size[0]}x{atlas.size[1]}, {kb:.0f} KB) and {out_js.relative_to(ROOT)}")
    print(f"  at rest: {entry['height']} px tall in the packed image, hips {entry['stand']} px above the ground")

    def cross(d, x, y, color, r=9):
        d.line([x - r, y, x + r, y], fill=color, width=3)
        d.line([x, y - r, x, y + r], fill=color, width=3)

    if 'pieces' in flags:   # each sheet, with its pieces numbered and the hinge points marked
        out = Path(flags['pieces'])
        for key, im in sheets.items():
            dbg = Image.new('RGBA', im.size, (58, 60, 72, 255))
            dbg.alpha_composite(im)
            d = ImageDraw.Draw(dbg)
            for i, pc in enumerate(pieces[key]):
                d.rectangle(pc['box'], outline=(255, 0, 255, 255), width=2)
                d.text((pc['box'][0] + 5, pc['box'][1] + 4), str(i + 1), fill=(255, 255, 0, 255))
            for kind, q, label in marks[key]:
                if kind == 'pivot':
                    cross(d, q[0], q[1], (255, 40, 40, 255))
                else:
                    d.ellipse([q[0] - 7, q[1] - 7, q[0] + 7, q[1] + 7], outline=(0, 255, 120, 255), width=3)
            dbg.convert('RGB').save(out.with_name(f'{out.stem}-{key}{out.suffix}'))
        print(f"  wrote the numbered sheets next to {out}")

    if 'preview' in flags:   # the puppet standing at rest
        m = 40
        left, right = min(b[0] for b in boxes), max(b[2] for b in boxes)
        pv = Image.new('RGBA', (int(right - left) + 2 * m, int(ground - top) + 2 * m), (58, 60, 72, 255))
        d = ImageDraw.Draw(pv)
        d.line([0, m + ground - top, pv.size[0], m + ground - top], fill=(255, 255, 255, 90), width=2)
        for name in spec['order']:
            b = box(name)
            P = parts[name]
            pv.alpha_composite(P['looks'][P['look']]['img'], (round(m + b[0] - left), round(m + b[1] - top)))
        if flags.get('marks', '1') != '0':
            for name in spec['order']:
                P = parts[name]
                cross(d, m + P['pos'][0] - left, m + P['pos'][1] - top, (255, 40, 40, 255), 6)
        pv.convert('RGB').save(flags['preview'])
        print(f"  wrote {flags['preview']}")


if __name__ == '__main__':
    main()
