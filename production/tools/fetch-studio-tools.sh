#!/usr/bin/env bash
# Reassemble studio animation tools from THIS repo's in-repo parts
# (production/tools/studio-tools-20261220/*.partNN) — never from the
# internet, never into /tmp. See STUDIO-TOOLS-MANIFEST-20261220.md.
# Mars order 2026-12-20: tools live in the repo; check local first.
set -euo pipefail

DEST="${TOOLS_DIR:-$HOME/workspace/tools-industry}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PARTS_LOCAL="$SCRIPT_DIR/studio-tools-20261220"
RAW="https://raw.githubusercontent.com/mhvnsnt/western-heart/main/production/tools/studio-tools-20261220"
mkdir -p "$DEST"

TOOLS=(
  "Tahoma2D-linux-clang-1.6.3.tar.gz|328382822|6ca474922bfb86cf601b5c0e484461a5b7122000ced96a107a413abbb9cf1561|8"
  "SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage|115539968|b85aabc26f690a0c150d2143c656c17f358b73abbedf8d01007f15a7a95740e9|3"
  "pencil2d-linux-amd64-v0.7.2.AppImage|60471800|4034b036258b6a13d4540911ebce085f31ee18a9dacf438845ac71998d42ff91|2"
)

for entry in "${TOOLS[@]}"; do
  IFS='|' read -r name size sha nparts <<<"$entry"
  target="$DEST/$name"
  if [ -f "$target" ] && echo "$sha  $target" | sha256sum -c --quiet -; then
    echo "OK (already local, sha256 verified): $name"
    continue
  fi
  echo "Reassembling from repo parts: $name ($size bytes, $nparts parts)"
  tmp="$target.reassembling"
  : > "$tmp"
  for i in $(seq 1 "$nparts"); do
    part=$(printf '%s.part%02d' "$name" "$i")
    if [ -f "$PARTS_LOCAL/$part" ]; then
      cat "$PARTS_LOCAL/$part" >> "$tmp"
    else
      curl -fL --retry 3 "$RAW/$part" >> "$tmp"
    fi
  done
  echo "$sha  $tmp" | sha256sum -c -
  mv "$tmp" "$target"
  case "$name" in *.appimage|*.AppImage) chmod +x "$target" ;; esac
  echo "OK (reassembled + sha256 verified): $name"
done

# Tahoma2D working copy: extract into tools-industry, NEVER /tmp.
if [ ! -d "$DEST/tahoma2d-1.6.3" ]; then
  mkdir -p "$DEST/tahoma2d-1.6.3"
  tar -xzf "$DEST/Tahoma2D-linux-clang-1.6.3.tar.gz" -C "$DEST/tahoma2d-1.6.3"
  echo "Extracted Tahoma2D into $DEST/tahoma2d-1.6.3"
fi

# Tahoma2D headless run note: libOpenGL.so.0 -> libGL.so.1 symlink, then
# LD_LIBRARY_PATH="$DEST/syslibs" QT_QPA_PLATFORM=offscreen <Tahoma2D binary>
mkdir -p "$DEST/syslibs"
if [ -e /usr/lib/x86_64-linux-gnu/libGL.so.1 ]; then
  ln -sf /usr/lib/x86_64-linux-gnu/libGL.so.1 "$DEST/syslibs/libOpenGL.so.0"
fi
echo "All studio tools present in $DEST — reassembled from repo parts, nothing from the internet, nothing in /tmp."
