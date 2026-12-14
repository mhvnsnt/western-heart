#!/usr/bin/env python3
"""t7_graph_motbin.py: the Motbin interface of tools/anim/t7_move_resolve.py, read from a fighter's IMPORTED T7 move
graph (game/assets/anim/t7/<code>/graph.json, wh-t7-graph/2, tools/anim/t7_graph_import.py) instead of the private GRE
mothead JSON. Added 2026-12-14 so a fighter whose graph is already in this repo (Master Raven -> Pond, Lucky Chloe ->
Ryusan, ...) can be resolved and wired without the private teardown.

Same data, same rules:
  - graph.json was imported from the same motbin (its source block names the bin sha256 and the decoders); its cancel
    rows are the motbin's cancel list with group cancels ALREADY expanded in place (field group_row records the
    origin), so expanded_cancels only has to stop at the AUTO row (cmd 0x8000), exactly where Motbin.expanded_cancels
    stops, and skip GROUP_END rows;
  - direction: a special command (cmd >= 0x8000, e.g. 0x8001 double-tap f) stands in the direction slot as in the
    motbin's direction_raw; otherwise the decoded dir mask; buttons: the decoded button mask (button_raw & 0xFF);
  - frame data: the move's damage and first/last active frame (graph first_active / last_active);
  - clip: the move's own bank + clip index + format (graph bank / clip / fmt), the key graph-clips/ is baked under.
Nothing here guesses: a row maps only through t7_move_resolve.py's own path + exact frame-data checks.
"""
import json

AUTO, GROUP_END = 0x8000, 0x800C
F_CMD, F_DIR, F_BTN, F_REQ, F_TO = 0, 1, 2, 5, 9


class GraphMotbin:
    def __init__(self, graph_path, code):
        self.code = code
        self.g = json.load(open(graph_path))
        self.aliases = self.g.get('aliases') or []
        self.moves = []
        for m in self.g['moves']:
            mm = dict(m)
            mm['active_frames'] = [m.get('first_active'), m.get('last_active')]
            self.moves.append(mm)
        self._stance = self.g.get('stance')

    def _resolve(self, mid):
        return self.aliases[mid - 0x8000] if mid >= 0x8000 and mid - 0x8000 < len(self.aliases) else mid

    def stance(self):
        if self._stance:
            for m in self.moves:
                if m['name'] == self._stance: return m
        return next(m for m in self.moves if m['name'].endswith('_sKAM00_'))

    def expanded_cancels(self, move):
        out = []
        for r in move['cancels']:
            cmd = r[F_CMD]
            if cmd == GROUP_END: continue
            if cmd == AUTO: break
            d = cmd if cmd > AUTO else r[F_DIR]
            out.append((d, r[F_BTN] & 0xFF, self._resolve(r[F_TO]), r[F_REQ]))
        return out

    def clip(self, move):
        return {'bank': move.get('bank'), 'clip': move.get('clip'), 'fmt': move.get('fmt'), 'file': 'graph.json'}
