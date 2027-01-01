#!/usr/bin/env python3
"""Map held DOA/VF/AKI-wrestling/WMXIX banks into WH system registries.
Proven-field only: a row is classified only from fields present in the bank
(doa_input H-direction, explicit High/Mid/Low in the community name, limb,
mk_category, mk_slot_eligibility). Unclassifiable rows stay unclassified and
are counted, never guessed. No generic Jin/Steve fallback is emitted.
Usage: map_held_banks.py [repo_root] [out_json]
"""
import json, re, sys, collections, pathlib
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else root/'game/data/doa-vf-wrestling-registry.json')
def load(p): return json.loads((root/p).read_text())
HOLD_DIR = {'8H':'high','4H':'mid-punch','6H':'mid-kick','2H':'low'}
def doa_class(m):
    inp = str(m.get('provenance',{}).get('doa_input') or '')
    if inp in HOLD_DIR: return ('hold', HOLD_DIR[inp], 'doa_input')
    if m['type'] == 'throw': return ('throw', None, 'type')
    name = m['name'].lower(); limb = m.get('limb') or ''
    level = next((l for l in ('high','mid','low') if re.search(r'\b'+l+r'\b', name)), None)
    if m['type'] == 'strike' and level:
        kind = 'punch' if limb.startswith('arm') else 'kick' if limb.startswith('leg') else None
        if level == 'mid' and kind: return ('strike', f'mid-{kind}', 'name+limb')
        if level in ('high','low'): return ('strike', level, 'name')
    return (m['type'], None, 'unclassified')

def main():
    doa = load('game/data/moveset-library/banks/doa.json')['moves']
    vf = load('game/data/moveset-library/banks/vf.json')['moves']
    vf5 = load('game/data/moveset-library/banks/vf5.json')['moves']
    wr = load('game/data/moveset-library/banks/wrestling.json')['moves']
    wm = load('game/data/moveset-library/banks/wmxix.json')['moves']
    idx = load('game/assets/anim/doa6/INDEX.json')
    dc = [doa_class(m) for m in doa]
    holds = collections.Counter(c[1] for c in dc if c[0]=='hold')
    strikes = collections.Counter(c[1] for c in dc if c[0]=='strike' and c[1])
    uncl = sum(1 for c in dc if c[2]=='unclassified')
    # AKI grammar: category keyword -> grammar slot family (proven mk_category text)
    def aki(m):
        cat = (m.get('provenance',{}).get('mk_category') or '')
        low = cat.lower()
        for kw, fam in [('turnbuckle','turnbuckle'),('ground','ground-grapple'),
          ('irish whip','irish-whip'),('counter','counter'),('taunt','taunt'),
          ('front weak','front-weak-grapple'),('front strong','front-strong-grapple'),
          ('front special','front-special-grapple'),('back weak','back-weak-grapple'),
          ('back strong','back-strong-grapple'),('back special','back-special-grapple'),
          ('running','running'),('flying','aerial'),('striking','strike'),('grapple','grapple-other')]:
            if kw in low: return fam
        return 'other'
    aki_fam = collections.Counter(aki(m) for m in wr)
    reg = {
      'format':'wh-doa-vf-wrestling-registry/1','date':'2026-12-23',
      'rule':'proven-field classification only; unclassified counted, never guessed; no generic Jin/Steve',
      'doa':{'bank_rows':len(doa),'characters':dict(collections.Counter(m['source_character'] for m in doa)),
        'hold_rows':sum(holds.values()),'holds_by_class':dict(holds),
        'strike_rows_classified':sum(strikes.values()),'strikes_by_hold_class':dict(strikes),
        'throw_rows':sum(1 for c in dc if c[0]=='throw'),'unclassified_rows':uncl,
        'hold_triangle':'strike > throw > hold > strike (4-way: 8H high / 4H mid-punch / 6H mid-kick / 2H low)',
        'rows':[{'id':m['id'],'name':m['name'],'kind':c[0],'hold_class':c[1],'basis':c[2],'anim_ref':m['anim_ref']} for m,c in zip(doa,dc)]},
      'doa6':{'clips_held':idx['totals']['clips'],'bank_files':idx['totals']['bank_files'],
        'stance_mapped':idx['totals']['stance_mapped'],
        'stance_unmapped':[k for k,v in idx['per_fighter'].items() if not v['stance_clip']],
        'bass_clips':idx['per_fighter']['doa6-Bass']['clips'],'bass_stance_mapped':bool(idx['per_fighter']['doa6-Bass']['stance_clip']),
        'note':'numbered clips, no number->move mapping; playable = stance only. Vain Abel/Bass owned by other lane.'},
      'vf':{'vf_bank_rows':len(vf),'vf5_bank_rows':len(vf5),
        'by_character':dict(collections.Counter(m['source_character'] for m in vf+vf5)),
        'signature_map':{'WOLF (VF)':{'wh':'EL TORO DE ORO','rows':21,'status':'signature reference; UR ur-char030 is deeper base'},
          'EL BLAZE (VF)':{'wh':'PABLO','rows':28,'status':'signature reference; UR ur-char003 is deeper base'},
          'JEFFRY (VF)':{'wh':'BANNON','rows':25,'status':'already wired verbatim in bannon.json'},
          'LEI-FEI (VF)':{'wh':'FINXSSE (canon, owner call owed)','rows':22,'status':'vf-leifei.json holds 812 rows separately'}},
        'unassigned_characters':['Akira Yuki','Sarah Bryant','Kage-Maru'],
        'motion_packs_held':0,'note':'rows only; VF5 motion never converted, no vf anim pack in tree'},
      'aki_no_mercy':{'bank_rows':len(wr),'grammar_families':dict(aki_fam),
        'slot_eligible_rows':sum(1 for m in wr if m.get('provenance',{}).get('mk_slot_eligibility')),
        'input_null_rows':sum(1 for m in wr if not m.get('input')),
        'source_character_null_rows':sum(1 for m in wr if not m.get('source_character')),
        'identities_unmapped':42,'note':'42 wrestler identities cannot resolve from this bank (source_character null on every row); owner/community identity map owed, not invented here',
        'anim_refs':'teardown .npy clip paths on all rows; WH-rig retarget/playable proof owed'},
      'wmxix':{'bank_rows':len(wm),'identity_status':'provisional registry labels, per-clip identity not decoded',
        'slot_eligible_rows':sum(1 for m in wm if m.get('provenance',{}).get('wmxix_slot_eligibility'))},
      'defjam':{'status':'converter+wire in open PR #2022 (not duplicated here)','parts_in_tree':3409,'playable_clips':0},
      'fire_pro':{'transfers_wired':['F1','F2','F3','F5','F6','F7','F8','F9','F12'],'transfers_owed':['F4','F10','F11','F13'],
        'formulas':'BLOCKED on Assembly-CSharp.dll + saves (owner PC)'},
      'koc2':{'raw_paths_held':39467,'decoded':0,'wired':0},
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(reg, indent=1))
    print(json.dumps({k:{kk:vv for kk,vv in v.items() if kk not in('rows','characters','by_character')} for k,v in reg.items() if isinstance(v,dict)}, indent=1))
if __name__ == '__main__': main()
