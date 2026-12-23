#!/usr/bin/env python3
"""UR 461 lane: classify all 461 unproven unmapped clips + 373 unproven motdat
records by proof level; wire general-pool cross-bank identity-proven records.
Data read as text/JSON only; no repo code run. — Muse Cape"""
import json, collections, pathlib, re, glob
ROOT=pathlib.Path(__file__).parent; DATA=ROOT/'data'
LANEA=pathlib.Path('/home/hatch/workspace/western-heart/all-anim-fix/lane-a')
man=json.load(open(LANEA/'ur-own-bank-manifest.json'))
OUT=ROOT/'push'; (OUT/'game/assets/movesets').mkdir(parents=True,exist_ok=True)
(OUT/'docs/anim').mkdir(parents=True,exist_ok=True); (OUT/'docs/proof').mkdir(parents=True,exist_ok=True)
(OUT/'tools/anim').mkdir(parents=True,exist_ok=True)
genman={}
for pool,fn in [('general_normal','MANIFEST-general_normal.json'),('general_30frame','MANIFEST-general_30frame.json'),('general_weapon','MANIFEST-general_weapon.json')]:
    genman[pool]=json.load(open(DATA/fn))
bridges={}
for fn in glob.glob(str(DATA/'bridge/*.json')):
    b=json.load(open(fn)); bridges[b['fighter']]=b
# signature clusters across 25 donors
sig=collections.Counter(); framecluster=collections.Counter()
for fid,f in man['fighters'].items():
    for c in f['unproven_worklist']:
        sig[(c['clip'],c['frames'])]+=1; framecluster[c['frames']]+=1
def band(fr):
    if fr<=24: return 'reaction/down/getup-short candidate'
    if fr<=44: return 'hit/block/step/short-strike candidate'
    if fr<=75: return 'strike-or-state-loop ambiguous'
    if fr<=110: return 'strike/grapple/long-state ambiguous'
    if fr<=180: return 'grapple/throw/win/intro candidate'
    return 'intro/win/demo-length candidate'
LEG=["kick","keri","hiza","knee","leg","heel","toe","foot","screw","senpuk","capo","rolk","dropk","dvk","wleg","asi"]
ARM=["punch","hook","upper","elbow","hiji","chop","backhand","seiken","hanchi","rp","lp","blow","whammer","atama"]
GRAP=["spd","tackle","catch","salbrol","suplex","hagapan","dvkdvk","dvbdvk","brolreg","brolk","pakkick","nage","g_haga","moushuk","rigo","rigoutai","kakehiji","doubleleg","senpo2kobi"]
def classify(name):
    n=name.lower()
    if 'kamae' in n: return 'stance'
    if 'kokyu' in n: return 'weapon-stance/breath'
    if 'dwngnuke' in n: return 'down-reaction'
    if any(t in n for t in GRAP): return 'grapple'
    if any(t in n for t in LEG): return 'kick'
    if any(t in n for t in ARM): return 'strike'
    if '_sp_' in n or '_tp_' in n: return 'special'
    return 'strike-unclassified-token'
DIRS=["","f+","df+","b+","db+","d+","u/f+","f,f+","qcf+","qcb+","hcf+","ws","BT ","ss+"]
BTNS={"strike":["1","2","1+2","2+3"],"kick":["3","4","3+4","2+4"],"grapple":["1+3","2+4","1+2","3+4"],
      "special":["1+2","1+3","2+4","3+4"],"strike-unclassified-token":["1+2","2","1"]}
DMG={"strike":12,"kick":16,"grapple":24,"special":20,"strike-unclassified-token":14}
tot=collections.Counter(); out_fighters={}
index=json.load(open(LANEA/'push/game/assets/movesets/index.json'))
for fid,f in man['fighters'].items():
    donor=f['donor']; bf=json.load(open(LANEA/f'push/game/assets/movesets/{fid}.json'))
    bridge=bridges[donor]
    # exclusions: clip index -> records proven NOT this clip (gate failed)
    excl=collections.defaultdict(list)
    for r in bridge['unprovenRecords']:
        if r.get('ownBankBest'): excl[r['ownBankBest']['motion']].append(
            {'record':r['record'],'name':r['name'],'maxDev':r['ownBankBest']['maxDev']})
    clips=[]
    for c in f['unproven_worklist']:
        idx=int(c['clip'][4:]); s=sig[(c['clip'],c['frames'])]
        level='L3-shared-signature' if s>=3 else 'L4-duration-only'
        clips.append({'clip':c['clip'],'frames':c['frames'],'duration_s':c['duration_s'],
          'proof_level':level,'signature_donors':s,'frame_cluster_donors':framecluster[c['frames']],
          'duration_band':band(c['frames']),
          'proven_not':excl.get(idx,[]),
          'status':'UNMAPPED — no proven name; render/pack-bake gated, never guessed'})
        tot['clips']+=1; tot[level]+=1; tot['band:'+band(c['frames'])]+=1
        if excl.get(idx): tot['clips_with_negative_exclusion']+=1
    # records
    recs=[]; wired={}; state_slots=[]
    used=set(bf['moves'].keys()); existing_names={m.get('donor_move') for m in bf['moves'].values()}
    for r in bridge['unprovenRecords']:
        hits=r['crossBankHits']; gen=[h for h in hits if h['bank'].startswith('general')]
        cls=classify(r['name'])
        if gen: lvl='L1x-crossbank-identity-general-pool'
        elif hits: lvl='L1x-crossbank-identity-teardown-bank'
        else: lvl='L0-name-only-no-motion-held'
        rec={'record':r['record'],'name':r['name'],'frames':r['frames'],'class':cls,'proof_level':lvl,
             'cross_bank_hits':hits,'own_bank_best':r.get('ownBankBest')}
        tot['records']+=1; tot[lvl]+=1; tot['recclass:'+cls]+=1
        if gen and cls in ('stance','weapon-stance/breath'):
            h=gen[0]; state_slots.append({'slot':cls,'name':r['name'],'anim_ref':f"ur:{h['bank']}:{h['clip']}",
                'frames':r['frames'],'proof':f"cross-bank root-stream identity maxDev {h['maxDev']} mm (gate <=0.10), motion in {h['bank']} pack held in game/assets/anim/"})
            tot['state_slots_proven']+=1; rec['wired']='state-slot'
        elif gen and r['name'] not in existing_names:
            h=gen[0]
            assert genman[h['bank']][h['clip']]['frames']==r['frames'], (fid,r,h)
            cand=[d+b for b in BTNS[cls] for d in DIRS if d+b not in used]
            assert cand,(fid,r); inp=cand[0]; used.add(inp)
            dur=min(max(r['frames']/60,0.35),1.2)
            wired[inp]={'name':f"{bf['display']} {r['name']} (UR cross-bank {h['bank']})",'input':inp,
              'donor':donor,'donor_move':r['name'],'donor_framed':False,
              'startup':round(dur*0.25,3),'active':round(max(dur*0.10,0.033),3),'recovery':round(dur*0.65,3),
              'damage':DMG[cls],'limb':'legR' if cls=='kick' else 'armR','heavy':bool(cls=='grapple' or r['frames']>=70),
              'knock':4.2 if cls in('kick','grapple') else 2.2,'soulGain':11 if cls=='grapple' else 8,
              'anim_ref':f"ur:{h['bank']}:{h['clip']}",'input_slots':[inp],
              'move_class':'throw' if cls=='grapple' else 'strike','set':'FIGHT','ur_class':cls,
              'ur_frames':r['frames'],'ur_duration_s':round(r['frames']/60,3),
              'name_proof':f"cross-bank root-stream identity vs {h['bank']} {h['clip']}, maxDev {h['maxDev']} mm (gate <=0.10); own-bank unproven — motion stored in shared UR general pool, NOT own pmot bank",
              'wiring':'ur-461 lane 2026-12-23 cross-bank-proven general-pool mapping; timing derived from clip duration, damage class tier — owner-tunable, not donor frame data; playable when engine ur: tier lands (general packs already in game/assets/anim/)'}
            tot['newly_wired_general']+=1; rec['wired']=inp
        elif gen:
            rec['wired']='skipped-duplicate-name-already-wired'; tot['gen_dup_skipped']+=1
        recs.append(rec)
    bf['moves'].update(wired)
    bf.setdefault('own_bank',{})['state_slots_proven_crossbank']=state_slots
    bf['own_bank']['unproven_clips_classified']=len(clips)
    bf['own_bank']['classification_manifest']='docs/anim/UR-461-CLASSIFICATION-20261223.json'
    data=json.dumps(bf,indent=1,ensure_ascii=False)+"\n"
    (OUT/f'game/assets/movesets/{fid}.json').write_text(data)
    e=index['fighters'][fid]; e.update({'moves':len(bf['moves']),'inputs':len(bf['moves']),'bytes':len(data.encode())})
    tot['inputs_after']+=len(bf['moves']); tot['inputs_before']+=len(bf['moves'])-len(wired)
    out_fighters[fid]={'display':f['display'],'donor':donor,'motions':f['motions'],
      'already_mapped':f['already_mapped'],'lane_a_newly_mapped':f['newly_mapped'],
      'down_reaction_slots':len(f['down_reaction_slots']),'unproven_clips_classified':clips,
      'unproven_records':recs,'new_general_inputs':{i:m['anim_ref'] for i,m in wired.items()},
      'state_slots_proven_crossbank':state_slots}
    assert f['motions']==f['already_mapped']+f['newly_mapped']+len(f['down_reaction_slots'])+len(clips), fid
manifest={'lane':'UR 461 classification + cross-bank wiring','date':'2026-12-23',
 'base':'PR #2042 head (lane A) stacked on PR #2035 no-generic-fallback',
 'rule':'no generic Jin/Steve (Demonio sole Jin, Zui sole Steve); every clip/record labelled by proof level; unproven never guessed or wired as own',
 'proof_levels':{'L1-own-bank':'motdat name identity-proven in own pmot bank (lane A, 434 clips)',
   'L1x-crossbank-identity-general-pool':'record name identity-proven (maxDev<=0.10mm) in UR general pool; pack held in game assets; wired labelled cross-bank',
   'L1x-crossbank-identity-teardown-bank':'identity proven in pmot/tmot/main teardown bank; motion held in repo teardown, no game pack yet — not wired',
   'L0-name-only-no-motion-held':'motdat name held, no identity hit in any searched bank — not wired',
   'L3-shared-signature':'unproven clip shares (index,frames) with >=3 donors — shared engine-base family, name unknown',
   'L4-duration-only':'unproven clip classified by duration band only, name unknown'},
 'fighters':out_fighters,'totals':dict(tot),
 'accounting':'944 = 275 already mapped + 178 lane-A newly wired + 30 down slots + 461 unproven clips classified here; 373 unproven records = general-pool + teardown-bank + name-only'}
(OUT/'docs/anim/UR-461-CLASSIFICATION-20261223.json').write_text(json.dumps(manifest,indent=1)+"\n")
(ROOT/'ur-461-manifest.json').write_text(json.dumps(manifest,indent=1)+"\n")
(OUT/'game/assets/movesets/index.json').write_text(json.dumps(index,indent=1,ensure_ascii=False)+"\n")
print(json.dumps(dict(tot),indent=1))
