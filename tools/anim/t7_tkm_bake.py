#!/usr/bin/env python3
"""t7_tkm_bake.py: the native (no Blender) twin of t7_graph_bake.py. Bakes every clip a T7 fighter's graph reaches into
the same wh-anim/1 bake-cache files, through the community tool's own code: TKMovesets2 (Kiloutre, GPL-3.0)
TAnimUtils decoder + AnimPreview::Pose (C++ port of BlenderTekkenDirect's applyRotationFromAnimdata on Koenji's
mannequin), built natively by tools/anim/tkmovesets2/native/build.sh (binary tkm_bake).

The posed mannequin is mapped into the Blender pose frame t7_bl_pose.py dumps (Y-up -> Z-up M; GlobalPos horizontal
axes as the Blender applier places them; toes rigid on the feet, as the applier leaves them), then the SAME
t7_c8_stance_bake.convert() writes the clip. Head-to-head (docs/handoffs/COMMUNITY-T7-PIPELINE-2026-12-04.md): decoder
identical to the game's own sampler (max 0.0001 deg), pose identical to the Blender bake (max 0.000012 m).
Also writes <cache>/root/<clip>.json (raw T7 root channel z, mm -> m) so t7_graph_pack.py needs no exe.

usage: python3 tools/anim/t7_tkm_bake.py --graph <dir>/graph.json --coverage <dir>/graph.coverage.json \
         [--reactions <dir>/graph.reactions.json] --mothead <mothead> --code kin --tkm-bake <tkm_bake> \
         --mannequin-bin <TKMovesets2 Resources/AnimPreview/mannequin.bin> --cache <dir> --character 'King (Tekken 7)' \
         --fighter pantera [--jobs 4]
"""
import argparse, hashlib, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from t7_anim64 import mota_anims  # noqa: E402
import t7_c8_stance_bake as SB  # noqa: E402

ARC = {'rotsm': 'mask/{code}rotsm.arc', 'motbin': 'bin/{code}mot.bin', 'common': 'mask/common.arc'}
M = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)  # TKMovesets2 armature (Y up) -> Blender world (Z up)
# Koenji mannequin rest of the two toe bones (AnimPreview's mannequin has no toes; the applier never drives them).
TOE_REST = {
    'R_Toe': {'parent': 'R_Foot', 'head': [-0.09986656159162521, -0.1530410796403885, 0.030192913487553596],
              'rot': [[7.286713662324473e-05, 0.001332209794782102, 0.9999990463256836],
                      [-0.9999998807907104, 2.7297470950315983e-08, 7.286714389920235e-05],
                      [-6.442957101171487e-08, -0.9999991059303284, 0.0013322248123586178]]},
    'L_Toe': {'parent': 'L_Foot', 'head': [0.10000010579824448, -0.1530410796403885, 0.03019276261329651],
              'rot': [[-6.408785111489124e-07, 1.1368683772161603e-13, 1.0],
                      [-0.9999999403953552, 3.1957135604443465e-08, -6.408785679923312e-07],
                      [-1.6616985476503032e-07, -1.0, -3.0905567882655305e-08]]}}
TOOL = {'tool': 'TKMovesets2 (native build, tools/anim/tkmovesets2/native/tkm_bake)',
        'repo': 'https://github.com/Kiloutre/TKMovesets', 'license': 'GPL-3.0'}


def sha256(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def clip_bytes(data, idx):
    m0 = re.search(b'MOTA', data).start()
    offs = [m0 + o for o in mota_anims(data, m0)]
    o = offs[idx]; later = [x for x in offs if x > o]
    return data[o:(min(later) if later else len(data))]


def posed_dict(head, clip):
    names = head['bones']; m = lambda a: np.array(a, float).reshape(4, 4)
    joints = [j for j in SB_JOINTS if j in names]
    rest = {}
    for j in joints:
        R = m(head['rest'][names.index(j)])
        rest[j] = {'rot': (M @ R[:3, :3]).tolist(), 'head': (M @ R[:3, 3]).tolist()}
    for t, r in TOE_REST.items():
        rest[t] = {'rot': r['rot'], 'head': r['head']}
    frames = []
    for f, pose in enumerate(clip['pose']):
        ch = clip['ch'][f]
        gx = ch[0] + ch[3]  # TekkenAnimHelper: offset x = LocalPos.x + GlobalPos.x, offset z = LocalPos.z - GlobalPos.z
        d = np.array([gx - (ch[2] + ch[5]), (ch[2] - ch[5]) - gx, 0.0]) / 1000.0  # Pose places (GlobalPos.z+LocalPos.z, gx); Blender wants (gx, LocalPos.z-GlobalPos.z)
        fr = {}
        for j in joints:
            P = m(pose[names.index(j)])
            fr[j] = {'rot': (M @ P[:3, :3]).tolist(), 'head': (M @ P[:3, 3] + d).tolist()}
        for t, r in TOE_REST.items():
            p = r['parent']; Rp = np.array(fr[p]['rot']); Rpr = np.array(rest[p]['rot'])
            fr[t] = {'rot': (Rp @ Rpr.T @ np.array(r['rot'])).tolist(),
                     'head': (np.array(fr[p]['head']) + Rp @ Rpr.T @ (np.array(r['head']) - np.array(rest[p]['head']))).tolist()}
        frames.append(fr)
    return {'joints': list(rest), 'rest': rest, 'frames': frames}


SB_JOINTS = ['BODY_SCALE__group', 'BASE', 'Spine1', 'Spine2', 'Neck', 'Head', 'Hip', 'R_Shoulder', 'R_Arm', 'R_ForeArm',
             'R_Hand', 'L_Shoulder', 'L_Arm', 'L_ForeArm', 'L_Hand', 'R_UpLeg', 'R_Leg', 'R_Foot', 'L_UpLeg', 'L_Leg', 'L_Foot']


def bake_batch(job):
    """job = (tkm_bake, mannequin, [(name, arc, clip, anim, move, fmt)], cache, character, fighter, arc_sha)"""
    exe, mann, items, cache, character, fighter, shas = job
    out = []
    with tempfile.TemporaryDirectory() as tmp:
        files, datas = [], {}
        for name, arc, clip, anim, move, fmt in items:
            if arc not in datas: datas[arc] = open(arc, 'rb').read()
            p = os.path.join(tmp, name + '.bin'); open(p, 'wb').write(clip_bytes(datas[arc], clip)); files.append(p)
        r = subprocess.run([exe, mann] + files, capture_output=True, text=True)
        if r.returncode: return [(it[0], False, 'tkm_bake exit %d: %s' % (r.returncode, r.stderr[-300:])) for it in items]
        lines = r.stdout.splitlines(); head = json.loads(lines[0])
        for it, line in zip(items, lines[1:]):
            name, arc, clip, anim, move, fmt = it
            c = json.loads(line)
            if not c.get('ok'): out.append((name, False, c.get('error'))); continue
            posed = posed_dict(head, c)
            prov = {'character': character, 'for_fighter': fighter, 'loop': True,
                    't7_source': {'file': SB.gre_path(arc) + ' (private GRE repo)', 'sha256': shas[arc], 'mota_block': 0,
                                  'clip': clip, 'anim': anim, 'format': fmt, 'frames': c['frames'], 'moves': [move],
                                  'decoder': dict(TOOL, function='TAnimUtils::FromMemory::ParseAnimation0x64 / raw 0xC8 floats')},
                    'applier': dict(TOOL, function='AnimPreview::Pose (C++ port of BlenderTekkenDirect applyRotationFromAnimdata)')}
            meta = {'file': 'TekkenMannequin_no_ik.blend (via TKMovesets2 mannequin.bin)', 'by': 'Koenji',
                    'url': 'https://mega.nz/folder/05pBGLAL#XPHcsgK2tBxT3RLMbZPaFw'}
            skel, clipd, worst = SB.convert(posed, prov, meta)
            if worst > 1e-3: out.append((name, False, 'FK self-check %.6f m' % worst)); continue
            json.dump(clipd, open(os.path.join(cache, name + '.json'), 'w'), separators=(',', ':'))
            z0 = float(c['ch'][0][2])
            root = [round((float(f[2]) - z0) / 1000.0, 5) for f in c['ch']]  # = t7_graph_pack.root_channel
            json.dump(root, open(os.path.join(cache, 'root', name + '.json'), 'w'))
            if not os.path.exists(os.path.join(cache, 'skeleton.json')):
                json.dump(skel, open(os.path.join(cache, 'skeleton.json'), 'w'), indent=1)
            out.append((name, True, 'baked %d frames (FK %.6f m)' % (c['frames'], worst)))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for k in ('--graph', '--coverage', '--mothead', '--code', '--tkm-bake', '--mannequin-bin', '--cache'):
        ap.add_argument(k, required=True)
    ap.add_argument('--reactions'); ap.add_argument('--character', required=True); ap.add_argument('--fighter', required=True)
    ap.add_argument('--jobs', type=int, default=4); ap.add_argument('--batch', type=int, default=40)
    a = ap.parse_args()
    g = json.load(open(a.graph)); cov = json.load(open(a.coverage))
    os.makedirs(os.path.join(a.cache, 'root'), exist_ok=True)
    mids = list(cov['reachable_moves'])
    if a.reactions: mids += json.load(open(a.reactions))['moves_to_bake']
    by_clip = {}
    for mid in mids:
        m = g['moves'][mid]; by_clip.setdefault((m['bank'], m['clip']), m)
    items, skip = [], 0
    shas = {}
    for (bank, clip), m in sorted(by_clip.items(), key=str):
        if bank not in ARC or clip is None or m['fmt'] not in ('0x64', '0xC8'): skip += 1; continue
        name = '%s_%d' % (bank, clip)
        if os.path.exists(os.path.join(a.cache, name + '.json')): skip += 1; continue
        arc = os.path.join(a.mothead, ARC[bank].format(code=a.code))
        if arc not in shas: shas[arc] = sha256(arc)
        items.append((name, arc, clip, m['anim'], m['name'], m['fmt']))
    jobs = [(a.tkm_bake, a.mannequin_bin, items[i:i + a.batch], a.cache, a.character, a.fighter, shas)
            for i in range(0, len(items), a.batch)]
    done = fail = 0; logp = os.path.join(a.cache, 'bake-log.jsonl')
    with ProcessPoolExecutor(a.jobs) as ex, open(logp, 'a') as log:
        for res in ex.map(bake_batch, jobs):
            for name, ok, msg in res:
                log.write(json.dumps({'clip': name, 'ok': ok, 'msg': msg, 'backend': 'tkm'}) + '\n')
                done += ok; fail += (not ok)
    print('TKM_BAKE', 'baked', done, 'failed', fail, 'cached/skipped', skip, 'unique', len(by_clip))


if __name__ == '__main__':
    main()
