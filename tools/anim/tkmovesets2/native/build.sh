#!/usr/bin/env bash
# Build tkm_pose + tkm_bake on Linux from upstream TKMovesets2 sources (GPL-3.0, https://github.com/Kiloutre/TKMovesets).
# Nothing from upstream is vendored here: the sources are cloned at a pinned commit at build time.
# usage: tools/anim/tkmovesets2/native/build.sh [OUT_DIR]   (needs git + g++ >= 12)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-$HERE/out}"; PIN="${TKM_PIN:-ed7ffe5}"
mkdir -p "$OUT/stub"
[ -d "$OUT/TKMovesets" ] || git clone -q https://github.com/Kiloutre/TKMovesets "$OUT/TKMovesets"
git -C "$OUT/TKMovesets" checkout -q "$PIN"
cp "$HERE/GameProcess_stub.hpp" "$OUT/stub/GameProcess.hpp"
printf 'extern "C" { extern const unsigned char mannequin_bin[]; extern const unsigned mannequin_bin_size; const unsigned char mannequin_bin[1]={0}; const unsigned mannequin_bin_size=0; }\n' > "$OUT/res.cpp"
S="$OUT/TKMovesets/TKMovesets2"
for T in tkm_pose tkm_bake; do
  g++ -std=c++20 -O2 -I"$OUT/stub" -I"$S/Utils" -I"$S/GameSpecific/AnimationPreview" -include cstdint -include cstring -include vector \
    -D'_byteswap_ushort=__builtin_bswap16' -D'_byteswap_ulong=__builtin_bswap32' -D'_byteswap_uint64=__builtin_bswap64' \
    "$HERE/$T.cpp" "$OUT/res.cpp" "$S/Utils/Animations_T_x64.cpp" "$S/Utils/Animations_Bounded.cpp" \
    "$S/GameSpecific/AnimationPreview/PreviewModel.cpp" -o "$OUT/$T"
done
echo "built $OUT/tkm_pose $OUT/tkm_bake (mannequin: $(find "$OUT/TKMovesets" -name mannequin.bin | head -1))"
