#!/usr/bin/env python3
"""Burger Yokai/Bob denominator audit (2026-12-23). Run from repo root.
Counts rows/slots/Yokai-slotted/specials/T8-slotted/Bob-throw-inputs per kit. — Muse Cape"""
import json,sys
for fid in ["burger","burger-speed-demon","burger-the-mouth","burger-demon"]:
    d=json.load(open(f"game/assets/movesets/{fid}.json")); moves,slots=d["moves"],d["slots"]
    targets=set(slots.values())
    yok=[k for k,m in moves.items() if "kusaregedo" in str(m.get("anim_ref"))]
    sp=[s for s in d.get("specials",[]) if s.get("samsho_move")]
    t8=[k for k,m in moves.items() if str(m.get("merge_source","")).startswith("t8:")]
    thr=[i for i in ["1+3","2+4","f+1+3","f+2+4","n,f,n,f+1+2"] if moves.get(slots.get(i),{}).get("t7_throw")]
    print(f"{fid}: rows={len(moves)} slots={len(slots)} targets={len(targets)} "
          f"yokai={sum(k in targets for k in yok)}/{len(yok)} specials={len(sp)} "
          f"t8={sum(k in targets for k in t8)}/{len(t8)} throws={len(thr)}/5")
