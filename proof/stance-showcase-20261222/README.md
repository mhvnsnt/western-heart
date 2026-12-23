# Western Heart — Portrait cards + fight-stance showcase (2026-12-22)

Owner ask: Master Sensei rig/portrait broken; show ALL portrait cards and rigs
in fight stance (select/fight), Madelyn excluded (test rig, not a fighter).

## Denominators (83 fighters)
- Select portrait card present: **83/83** (`contact-sheet-01..07.png`, batches of 12, native 320x320 unretouched)
- Portrait plays OWN bank stance (`tekken-bank`): **29/83**
- Portrait plays GENERIC CMU fallback (`cmu-14_01`, bank stance failed fit/missing): **52/83** — named in `portraits-audit.md`
- T7 win pose: **1/83** (Pantera); stance missing: **1/83** (Bannon); unframed: **1/83** (Mariposa)
- Per-fighter sheet: **83/83** (`fighters/<id>-sheet.png`): portrait card + bank
  fight-stance skeleton front/side (decoded `t3_neutral` clip FK on bank skeleton)
  + bank/model/bones/framed/gate-fail labels. `stance-contact-01..07.png` batches of 12.
- Videos: `portrait-cards.mp4`, `stance-showcase.mp4` (contact-sheet slideshows, labeled as such)

## Honest limits
- Portrait busts ARE the select-screen stance capture (PreviewPane, attire-1 model,
  bank stance or CMU fallback per manifest). Full-body in-engine model capture was
  NOT run: repo checkout failed the execution-risk check in this session, so repo
  capture code (`tools/portraits/capture.mjs`, poselab) was not executed. Needs owner
  go-ahead to run repo capture code, then stance still + skeleton overlay on mesh per fighter.
- Skeleton panels are the BANK stance skeleton, not the fighter mesh skinned into it.
  For 52 CMU-fallback fighters the portrait does NOT play that bank stance — sheets say so.
- Master Sensei: see `master-sensei-fix.md` + `master-sensei-diagnosis.png`.

## Files
`contact-sheet-*.png`, `stance-contact-*.png`, `fighters/*-sheet.png`,
`portraits-audit.md`, `stance-manifest.json`, `make_stance_sheets.py`, videos above.

— Muse Cape (stance-showcase lane)

## Verification record

- contact-sheet-01.png
- contact-sheet-02.png
- contact-sheet-03.png
- contact-sheet-04.png
- contact-sheet-05.png
- contact-sheet-06.png
- contact-sheet-07.png
- stance-contact-01.png
- stance-contact-02.png
- stance-contact-03.png
- stance-contact-04.png
- stance-contact-05.png
- stance-contact-06.png
- stance-contact-07.png
- portrait-cards.mp4
- stance-showcase.mp4
- master-sensei-diagnosis.png
- stance-manifest.json

— Muse Cape (WH unblock lane)
