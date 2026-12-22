#!/usr/bin/env python3
"""Assemble the smooth-match proof cut from stepped-capture frames.

Input: a smooth/ capture dir (f%05d.jpg + meta.json from
test/e2e/smooth-match-capture.mjs). Output: 1280x720 30fps CFR mp4,
labeled segments + controls, continuous music bed, announcer-chain
clips mixed at their logged virtual trigger times, loudnorm -16 LUFS.
This is the assembly half of the 2026-12-21 smooth proof route; it
was run ad hoc then, it lives in the repo now (tools law).

Usage:
  python3 tools/proof-harness/assemble_smooth_match.py \
      <framesDir> <out.mp4> [--end-frame N] [--end-label TEXT]
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def esc(text):
    return text.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frames")
    ap.add_argument("out")
    ap.add_argument("--end-frame", type=int, default=None,
                    help="last frame index to include (default: all)")
    ap.add_argument("--end-label", default=None)
    args = ap.parse_args()

    frames = Path(args.frames)
    meta = json.loads((frames / "meta.json").read_text())
    total = meta["totalFrames"]
    end = min(args.end_frame if args.end_frame is not None else total - 1, total - 1)
    dur = (end + 1) / 30.0
    vs_secs = 45 / 30.0
    vs_start = meta.get("vsVnowStart", 0)
    fight_start = meta.get("fightVnowStart", vs_start + 1500)

    def video_time(vnow_ms):
        if vnow_ms < fight_start:
            return max(0.0, min(vs_secs, (vnow_ms - vs_start) / 1000.0))
        return vs_secs + (vnow_ms - fight_start) / 1000.0

    # First wall-break frame from per-second events (for the label).
    break_frame = None
    for ev in meta.get("events", []):
        if ev.get("broken"):
            break_frame = ev["frame"]
            break
    end_label = args.end_label or (
        "Wall break: camera follows fighters past the breach, debris clear"
        if break_frame is not None else "Proof cut ends (round continues)")

    draw = [
        f"drawtext=fontfile={FONT}:text='{esc('Controls: A/D move  W/S sidestep  1/2/3/4 limbs  J punch  K kick  U grab  Space block  (AI vs AI demo)')}'"
        ":fontsize=20:fontcolor=white:borderw=2:bordercolor=black:x=(w-text_w)/2:y=86"
        f":enable='between(t,{vs_secs},{dur})'",
        f"drawtext=fontfile={FONT}:text='{esc('VS - Pantera vs Tobi, Octagonal Shrine Par-Fang (loading trimmed)')}'"
        ":fontsize=22:fontcolor=white:borderw=2:bordercolor=black:x=(w-text_w)/2:y=h-64"
        f":enable='between(t,0,{vs_secs})'",
        f"drawtext=fontfile={FONT}:text='{esc(end_label)}'"
        ":fontsize=22:fontcolor=white:borderw=2:bordercolor=black:x=(w-text_w)/2:y=h-64"
        f":enable='between(t,{max(vs_secs, dur - 4)},{dur})'",
    ]
    if break_frame is not None:
        bt = break_frame / 30.0
        draw.append(
            f"drawtext=fontfile={FONT}:text='{esc('WALL BREAK - bounds extend, camera follows')}'"
            ":fontsize=24:fontcolor=yellow:borderw=2:bordercolor=black:x=(w-text_w)/2:y=h-104"
            f":enable='between(t,{bt},{min(dur, bt + 3)})'")

    inputs = ["-framerate", "30", "-i", str(frames / "f%05d.jpg")]
    music = ROOT / "game/assets/music/battle-volatile.mp3"
    filters = [f"[0:v]trim=end_frame={end + 1},setpts=PTS-STARTPTS,"
               + ",".join(draw) + ",format=yuv420p[v]"]
    audio_labels = []
    idx = 1
    if music.exists():
        inputs += ["-stream_loop", "-1", "-i", str(music)]
        filters.append(f"[{idx}:a]atrim=0:{dur},volume=0.16,"
                       f"afade=t=in:st=0:d=1,afade=t=out:st={max(0, dur - 2)}:d=2[music]")
        audio_labels.append("[music]")
        idx += 1
    for i, v in enumerate(meta.get("voiceLog", [])):
        m = re.search(r"\((assets/[^)]+)\)", v.get("msg", ""))
        if not m:
            continue
        clip = ROOT / "game" / m.group(1)
        t = video_time(v["t"])
        if not clip.exists() or t >= dur:
            print(f"skip voice {m.group(1)} at {t:.2f}s (exists={clip.exists()})")
            continue
        inputs += ["-i", str(clip)]
        delay = int(t * 1000)
        vol = 1.0 if "announcer-chain" in m.group(1) else 0.7
        filters.append(f"[{idx}:a]volume={vol},adelay={delay}|{delay}[a{i}]")
        audio_labels.append(f"[a{i}]")
        idx += 1
        print(f"voice {m.group(1)} at {t:.2f}s")
    if not audio_labels:
        sys.exit("no audio sources found")
    filters.append("".join(audio_labels)
                   + f"amix=inputs={len(audio_labels)}:duration=longest:normalize=0,"
                   + "loudnorm=I=-16:TP=-1.5:LRA=11[a]")

    cmd = ["ffmpeg", "-y", *inputs,
           "-filter_complex", ";".join(filters),
           "-map", "[v]", "-map", "[a]",
           "-c:v", "libx264", "-preset", "medium", "-crf", "19",
           "-r", "30", "-fps_mode", "cfr",
           "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
           "-t", f"{dur:.3f}", "-movflags", "+faststart", args.out]
    print(" ".join(cmd[:8]), "...")
    subprocess.run(cmd, check=True)
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "format=duration,size:stream=codec_name,width,height,avg_frame_rate",
         "-of", "default=noprint_wrappers=1", args.out],
        capture_output=True, text=True)
    print(probe.stdout)
    print(f"frames 0..{end} dur {dur:.1f}s break_frame {break_frame}")


if __name__ == "__main__":
    main()
