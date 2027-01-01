import json
g=json.load(open('game/assets/anim/t7/king/graph.json'))
bank=json.load(open('game/assets/anim/t7/king/graph-clips/index.json'))['clips']
P=json.load(open('game/assets/anim/t7/king/graph.props.json'))['moves']
inv=json.load(open('docs/proof/2026-12-04/pantera-grapples/king_throw_inventory.json'))
N={m['name']:m for m in g['moves']}
def ck(m): return f"{m['bank']}_{m['clip']}" if m else None
def fr(m): 
    k=ck(m); return bank.get(k,{}).get('frames') if k else None
def dmgprops(m):
    return [e[3] for e in P[m['id']]['extra'] if e[2]==33307] if m else []
rows=[]
for o in inv:
  fm=o['victims'].get('front')
  if not fm: continue
  for nm,dmg,*_ in fm:
    base=nm[:-1] if nm.endswith('n') else nm
    n=N[nm]; y=N.get(base+'y') 
    # also patterns like Kg_FLnage00_n -> Kg_FLnage00_y
    if not y and nm.endswith('_n'): y=N.get(nm[:-2]+'_y')
    escn=N.get('Esc_'+nm.split('_',1)[1]) if '_' in nm else None
    escy=N.get('Esc_'+(y['name'].split('_',1)[1])) if y else None
    thr=N[o['name']]
    rows.append(dict(attempt=o['name'],inputs=o['neutral_inputs'] or o['other_from'][:3],attempt_clip=ck(thr),attempt_frames=fr(thr),
      thrower=nm,thrower_clip=ck(n),thrower_frames=fr(n),thrower_damage=n['damage'],
      receiver=y and y['name'],receiver_clip=ck(y),receiver_frames=fr(y),receiver_damage_props=dmgprops(y),
      esc_n=escn and escn['name'],esc_n_clip=ck(escn),esc_y=escy and escy['name'],esc_y_clip=ck(escy),esc_frames=(fr(escn),fr(escy))))
json.dump(rows,open('docs/proof/2026-12-04/pantera-grapples/king_throw_pairs.json','w'),indent=1)
for r in rows: print(r['attempt'],r['inputs'],'|',r['thrower'],r['thrower_clip'],r['thrower_frames'],r['thrower_damage'],'|',r['receiver'],r['receiver_clip'],r['receiver_frames'],r['receiver_damage_props'],'| esc',r['esc_n'],r['esc_y'],r['esc_frames'])
