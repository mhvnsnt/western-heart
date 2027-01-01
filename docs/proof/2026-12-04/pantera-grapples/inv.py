import json,collections
g=json.load(open('game/assets/anim/t7/king/graph.json'))
c=json.load(open('game/assets/anim/t7/king/graph.commands.json'))
M={m['id']:m for m in g['moves']}; N={m['name']:m for m in g['moves']}
F=g['cancel_fields']; fi={k:i for i,k in enumerate(F)}
SIT={2594:'front',1610:'left',1612:'right',1614:'back',2598:'air'}
th=[m for m in g['moves'] if m['damage']==0x4000]
# inputs reaching each throw move
reach=collections.defaultdict(list)
for r in c['all']:
    if r['to'] in {m['name'] for m in th}:
        reach[r['to']].append((r['from'],r['notation'],r['status']))
idx=json.load(open('game/assets/anim/t7/king/throws/index.json'))['clips']
have={(v['bank'].split('.')[0].replace('kin',''),) for v in idx.values()}
havekeys=set(idx)
out=[]
for m in th:
    vict={}
    for cc in m['cancels']:
        req=cc[fi['req']]; to=cc[fi['to']]
        if req in SIT and to in M:
            v=M[to]; vict.setdefault(SIT[req],[]).append((v['name'],v['damage'],v['bank'],v['clip'],v['anim']))
    ins=sorted({n for f,n,s in reach[m['name']] if f=='Kg_sKAM00_'})
    out.append(dict(id=m['id'],name=m['name'],anim=m['anim'],bank=m['bank'],clip=m['clip'],first_active=m['first_active'],
        neutral_inputs=ins, other_from=sorted({f+':'+n for f,n,s in reach[m['name']] if f!='Kg_sKAM00_'})[:6], victims=vict,
        thrower_clip_extracted=f"{'common' if m['bank']=='common' else 'rotsm'}_{m['clip']}" in havekeys))
json.dump(out,open('docs/proof/2026-12-04/pantera-grapples/king_throw_inventory.json','w'),indent=1)
for o in out:
    print(o['id'],o['name'],o['neutral_inputs'],o['other_from'][:3],'thrX' if o['thrower_clip_extracted'] else '', {k:[(a,b) for a,b,*_ in v] for k,v in o['victims'].items()})
