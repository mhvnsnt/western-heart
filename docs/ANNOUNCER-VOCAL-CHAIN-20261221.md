# Western Heart Announcer — Vocal Chain (2026-12-21)

Owner order 03:14 CST: vocal chain version with settings toggle, on top of
all 121 uploads / 104 unique clips / 91 unique lines wired into the game.

## Plain vs chain (answer to owner's question)

The clips merged in PR #1933 are the owner's exact originals — NO vocal
chain or mastering was applied to the clips themselves (the demo reels were
sequencing + overall loudness only). They already sound good raw, so:

- **Default: vocal chain ON** (owner 2026-12-21 13:44 CST).
- **Settings > ANNOUNCER VOICE EFFECTS** (`wh_settings_v1.announcerChain`,
  default `true`/absent = on, persisted, live switch): ON plays the
  processed variant set; OFF plays the plain original voice exactly as
  recorded. Originals stay exact and untouched either way.

## Variant set

- Plain: `game/assets/voices/announcer/*.wav` (115, exact owner WAVs)
- Chain: `game/assets/voices/announcer-chain/*.wav` (115, same filenames)
- Manifest `game/data/voices/announcer.json`: every clip carries
  `chainFile` / `chainRepoPath` / `chainSha256` / `chainBytes`;
  top-level `vocalChain` block records default + toggle.
- Playback: `voice.js` `_announcerVariant()` reads the setting live on
  every announcer call (director clips and announce() path both).
- UI: `menus.js` DEFAULT_SETTINGS `announcerChain: true` +
  toggleRow('ANNOUNCER VOICE EFFECTS', 'announcerChain') after SOUND.

## Chain spec (ffmpeg 9.1, per clip, intelligibility first)

Analysis first: sampled clips measured mean volume -32.5..-19.4 dB,
peaks to 0.0 dBFS — wide level spread, hence compression + loudness
normalization to one consistent target, limiter ceiling below clipping.

1. Pad 1.4 s tail (reverb ring-out room)
2. High-pass 75 Hz (rumble cleanup)
3. Body EQ +1.5 dB @ 180 Hz Q0.8; presence +2.5 dB @ 3.2 kHz Q1.0;
   air +1.5 dB @ 6.5 kHz Q1.0
4. De-ess (i=0.35, m=0.5, f=0.5)
5. Compression: threshold -18 dB, ratio 3:1, attack 5 ms, release 120 ms,
   makeup +3 dB (even, no pumping)
6. Exciter: amount 1.2, drive 2, blend 2, freq 6 kHz (subtle saturation)
7. Soft clip tanh, threshold 0.85, output 0.9 (glue)
8. Dungeon/arena plate-hall: generated stereo IR (1.6 s, 25 ms predelay,
   exponential decay, decorrelated, lowpassed noise), convolution wet
   mixed at 0.16 under dry — MK dungeon + CvS2/Tekken arena blend
9. Slap delay: 110 ms, decay 0.12, low in the mix
10. Stereo widen: delay 12, feedback 0.25, crossfeed 0.25, drymix 0.9
11. Lookahead limiter: limit 0.89, attack 2 ms, release 60 ms
12. Loudness: EBU R128 loudnorm I=-16 LUFS, TP=-1.5 dBTP, LRA=9 —
    consistent level across all 104 clips, no clipping

Renders are WAV 44.1 kHz stereo, same names as plain set.

## Proof

- A/B reel: `proof/announcer-chain-ab-20261221.mp3` + `.mp4` — 16
  representative lines, each plain then chain, labeled on screen.
- Full every-line demo (plain): `proof/announcer-full-demo-20261221.mp4`
  + `.mp3`, tracklist `proof/announcer-full-demo-20261221-tracklist.md`
  (104 clips once each, already on main via PR #1938).
- Full every-line demo (vocal chain): `proof/announcer-full-demo-chain-20261221.mp4`
  (9116533 bytes, 1280x720, 380.3 s, 104 clips, sha256 6b9181e6ebcc162fd37d5a735b17615c133bf0b8da79ed0d2e95bbecfed1957d) +
  `proof/announcer-full-demo-chain-20261221.mp3`
  (9130153 bytes, 380.3 s, sha256 1dbef9b79cccb39e9b7b850aa08eb5b9da2ee14f0d202ddfbc15ae6e72a8aff2).
  Provenance, stated honestly: this chain full demo was rebuilt from the
  owner's original uploads using the documented chain spec above — an
  equivalent chain, NOT byte-identical to the repo
  `game/assets/voices/announcer-chain/` renders. Owner 13:44 CST ordered
  the chain as DEFAULT with an ANNOUNCER VOICE EFFECTS on/off toggle
  (plain voice when off); that default-on implementation lands in the
  announcer batch lane. Ear verdict remains the owner's.
- Test: `test/announcer-pack.test.mjs` asserts chain variant exists for
  every clip, recorded wrestling/menu pools play, chain variant on
  every clip (115).
