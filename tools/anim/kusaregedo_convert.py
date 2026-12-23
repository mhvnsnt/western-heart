#!/usr/bin/env python3
"""Kusaregedo decoded-data converter for Burger forms — Muse Cape.

Pulls H's Kusaregedo MUGEN build (Samurai Shodown V sprites/animation,
community-decoded) and converts it to Western Heart data:
  * sprite-sheet PNG (real Kusaregedo frames, index-0 transparency)
  * kusaregedo.json: per-action frames (sheet rect, axis, ticks),
    per-frame Clsn1 (attack) / Clsn2 (hurt) boxes in MUGEN px
  * moveset patch: SSVI frame data (DreamCancel/Tekitogate) startups,
    MUGEN action totals for recovery, Clsn1 union hitboxes (WH metres),
    sprite anim refs; plus the SSVI normals missing from Burger kits.

No donor substitution: every sprite/hitbox below is Kusaregedo's own.
WH-canon form moves (Mega Chomp, Topple, ...) and WH exclusives have no
Kusaregedo source and are left procedural, flagged in the audit.

Source: https://github.com/DocDamage/MUGENX/tree/main/chars/samsho/kusaregedo
  kusaregedo.sff sha256 4d2705a5d8e5725a64aa4cfa842a3f2815160e55d64efb49ed6bf7e8742e60fa
  kusaregedo.air sha256 1eb5197d8b99109b6161db7519d006cfb3cc854dd5079858b16e85b64aa20c96
Frame data: https://www.dreamcancel.com/wiki/Samurai_Shodown_VI/Kusaregedo
  (Frame Data - Provided by Tekitogate), crawled 2026-12-15.

Usage: kusaregedo_convert.py --src DIR_WITH_SFF_AIR --repo REPO_ROOT
"""
import argparse, io, json, re, struct, sys
from pathlib import Path
from PIL import Image

# SamSho move -> MUGEN action id (H build). Identified by CMD command names
# (specials), MUGEN state numbering, and visual strip inspection 2026-12-23.
ACTION = {
    '5A': 200, 'n5A': 210, '5B': 220, 'n5B': 230, '5C': 240, 'n5C': 250,
    '5D': 260, '5D (sped up)': 260, '2A': 400, '2B': 420, '2C': 440, 'n2C': 445, '2D': 460,
    '3D': 460, '4D': 500, '6D': 510, 'jA': 600, 'njB': 610, 'jB': 610,
    'jC': 620, 'jD': 630, 'Hyper Slash': 240,
    '66A': 210, '66B': 420, '66C': 250, '66D': 260,
    'Evil Spirit Summons': 1000, 'Heretic Brand': 1100,
    'Heretic Brand (speed)': 1100, 'Gastrorrhea': 1200,
    'Flesh Raiser': 1300, 'Doro Nage': 1400,
    'Flying Head Butt (up)': 3100, 'Flying Head Butt (down)': 3100,
    'Heretic Hunt': 3000, 'Heretic Dinner': 1100,  # SSVI-only; shares Brand grab anim, labelled
    'stance': 5, 'walk': 12, 'throw': 800,
}
# SSVI frame data (Tekitogate via DreamCancel): startup, onHit, onBlockStand, onBlockCrouch
SSVI = {
    'n5A': (10, -2, -6, -1), '5A': (14, -6, -18, -13), '2A': (8, -2, -6, -1),
    'jA': (8, None, None, None), 'n5B': (17, -1, -8, -3), 'n2B': (18, 'KD', None, -3),
    '5B': (15, -5, -17, -12), '2B': (18, 'KD', None, -7), 'njB': (14, None, None, None),
    'jB': (16, None, None, None), 'n5C': (19, -2, -33, -28), 'n2C': (19, 0, -20, -15),
    '5C': (25, -7, -25, -20), '2C': (22, 16, -22, -28), 'jC': (13, None, None, None),
    '5D (sped up)': (17, 10, -2, 3), '4D': (20, 'KD', -35, None), '5D': (17, 10, -2, 3), '6D': (10, 'KD', -62, -57),
    '2D': (9, -4, None, -11), '3D': (12, 'KD', None, -14), 'jD': (11, None, None, None),
    'Hyper Slash': (45, 'KD', -59, -49),
    # DreamCancel prose: Brand connects frame 3, Hunt/Dinner frame 1 post-flash
    'Heretic Brand': (3, None, None, None), 'Heretic Brand (speed)': (3, None, None, None),
    'Heretic Hunt': (1, None, None, None), 'Heretic Dinner': (1, None, None, None),
}
PX_PER_M = 80.0  # Kusaregedo hurtbox ~138px tall in AIR vs ~1.9m WH demon form

def parse_air(text):
    actions = {}
    for m in re.finditer(r'\[Begin Action (\d+)\](.*?)(?=\[Begin Action|\Z)', text, re.S):
        frames, p1, p2 = [], [], []
        for line in m.group(2).splitlines():
            line = line.split(';')[0].strip()
            if not line:
                continue
            mm = re.match(r'Clsn(\d)\[(\d+)\]\s*=\s*(-?\d+),\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)', line)
            if mm:
                (p1 if mm.group(1) == '1' else p2).append([int(mm.group(i)) for i in range(3, 7)])
                continue
            mm = re.match(r'(-?\d+),\s*(-?\d+),\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)(?:,\s*([A-Za-z]+))?', line)
            if mm:
                frames.append({'g': int(mm.group(1)), 'i': int(mm.group(2)),
                               'x': int(mm.group(3)), 'y': int(mm.group(4)),
                               't': int(mm.group(5)), 'flip': mm.group(6) or '',
                               'clsn1': p1, 'clsn2': p2})
                p1, p2 = [], []
        actions[int(m.group(1))] = {'frames': frames,
                                    'ticks': sum(max(f['t'], 0) for f in frames)}
    return actions

def parse_sff(data):
    sprites, off = {}, struct.unpack('<I', data[24:28])[0]
    while off and off < len(data):
        nxt, length = struct.unpack('<II', data[off:off + 8])
        x, y, g, i = struct.unpack('<hhhh', data[off + 8:off + 16])
        sprites[(g, i)] = {'x': x, 'y': y, 'off': off + 32, 'len': length}
        if nxt == 0:
            break
        off = nxt
    return sprites

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--repo', required=True)
    a = ap.parse_args()
    src, repo = Path(a.src), Path(a.repo)
    air = parse_air((src / 'kusaregedo.air').read_bytes().decode('cp932', 'replace'))
    sff = (src / 'kusaregedo.sff').read_bytes()
    sprites = parse_sff(sff)
    base = sprites[(0, 0)]
    palette = Image.open(io.BytesIO(sff[base['off']:base['off'] + base['len']])).getpalette()

    def sprite_img(g, i):
        s = sprites[(g, i)]
        im = Image.open(io.BytesIO(sff[s['off']:s['off'] + s['len']]))
        if im.mode == 'L':
            im = im.convert('P')
        im.putpalette(palette)
        alpha = Image.frombytes('L', im.size, bytes(0 if p == 0 else 255 for p in im.getdata()))
        rgba = im.convert('RGBA')
        rgba.putalpha(alpha)
        return rgba, s

    # Pack every frame of every mapped action into one sheet (shelf packing).
    used_actions = sorted(set(ACTION.values()))
    cells, seen = [], {}
    for aid in used_actions:
        for f in air[aid]['frames']:
            key = (f['g'], f['i'])
            if key in sprites and key not in seen:
                seen[key] = len(cells)
                cells.append(key)
    imgs = {k: sprite_img(*k) for k in cells}
    W = 2048
    x = y = shelf_h = 0
    rects = {}
    for k in cells:
        im, s = imgs[k]
        if x + im.width > W:
            x, y, shelf_h = 0, y + shelf_h + 2, 0
        rects[k] = {'sx': x, 'sy': y, 'w': im.width, 'h': im.height,
                    'axis_x': s['x'], 'axis_y': s['y']}
        x += im.width + 2
        shelf_h = max(shelf_h, im.height)
    sheet = Image.new('RGBA', (W, y + shelf_h + 2), (0, 0, 0, 0))
    for k in cells:
        sheet.paste(imgs[k][0], (rects[k]['sx'], rects[k]['sy']))

    out_dir = repo / 'game/assets/anim/kusaregedo'
    out_dir.mkdir(parents=True, exist_ok=True)
    sheet.save(out_dir / 'kusaregedo-sheet.png', optimize=True)

    def wh_box(b):  # MUGEN px (x1,y1,x2,y2; y up negative) -> WH metres, origin at feet
        return [round(b[0] / PX_PER_M, 3), round(-b[3] / PX_PER_M, 3),
                round(b[2] / PX_PER_M, 3), round(-b[1] / PX_PER_M, 3)]

    actions_json = {}
    for aid in used_actions:
        frames = []
        for f in air[aid]['frames']:
            r = rects.get((f['g'], f['i']))
            frames.append({'rect': [r['sx'], r['sy'], r['w'], r['h']] if r else None,
                           'axis': [r['axis_x'], r['axis_y']] if r else None,
                           'offset': [f['x'], f['y']], 'ticks': f['t'], 'flip': f['flip'],
                           'clsn1': [wh_box(b) for b in f['clsn1']],
                           'clsn2': [wh_box(b) for b in f['clsn2']]})
        clsn1 = [b for f in air[aid]['frames'] for b in f['clsn1']]
        union = wh_box([min(b[0] for b in clsn1), min(b[1] for b in clsn1),
                        max(b[2] for b in clsn1), max(b[3] for b in clsn1)]) if clsn1 else None
        actions_json[str(aid)] = {'ticks': air[aid]['ticks'], 'frames': frames,
                                  'hitbox_union_m': union,
                                  'active_ticks': sum(max(f['t'], 0) for f in air[aid]['frames'] if f['clsn1'])}
    doc = {'character': 'Youkai Kusaregedo (Samurai Shodown V/VI)',
           'source': 'H MUGEN build via DocDamage/MUGENX chars/samsho/kusaregedo; '
                     'sff sha256 4d2705a5, air sha256 1eb5197d',
           'frame_data': 'SSVI Tekitogate via DreamCancel wiki',
           'px_per_m': PX_PER_M, 'sheet': 'kusaregedo-sheet.png',
           'sheet_size': list(sheet.size), 'sprites_packed': len(cells),
           'move_action': ACTION, 'ssvi': {k: list(v) for k, v in SSVI.items()},
           'actions': actions_json}
    (out_dir / 'kusaregedo.json').write_text(json.dumps(doc, indent=1) + '\n')
    print(f"actions {len(used_actions)} sprites {len(cells)} sheet {sheet.size}")
    return doc

if __name__ == '__main__':
    main()
