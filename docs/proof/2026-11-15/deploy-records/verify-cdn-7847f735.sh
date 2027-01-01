#!/bin/bash
cd ~/workspace/western-heart-deploy/scratch-7847f735 || exit 1
verify() {
  local name="$1" url="$2" expect_sha="$3" expect_size="$4"
  curl -sL --compressed --max-time 900 -o "$name" "$url"
  local code=$?
  local size=$(stat -c%s "$name" 2>/dev/null)
  local sha=$(git hash-object "$name" 2>/dev/null)
  if [ "$sha" = "$expect_sha" ] && [ "$size" = "$expect_size" ]; then
    echo "PASS $name size=$size sha=$sha"
  else
    echo "FAIL $name size=$size (want $expect_size) sha=$sha (want $expect_sha) curl=$code"
  fi
}
verify yukihyo-a2.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/yukihyo/attires/attire2/source/yukihyo-a2-bobcat-pride-rigged-cdn.glb" 8c6856cfd9adb58130c50e8da4f7d5d41ebe9cc1 17430768 &
verify yukihyo-a3.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/yukihyo/attires/attire3/source/yukihyo-a3-tiger-king-rigged-cdn.glb" e568dd5ad608ef8bab4d13228d2135fce509f716 17184168 &
verify dxmmii.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/dxmmii/attires/attire1/model-rigged-cdn.glb" 6cdc9271c43b322170766405ebf5ec89f9619d57 17741924 &
verify megami.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/parvati/attires/attire1/model-rigged-cdn.glb" ae07e6ed1d0885ef461b737c07791f3ad406170d 17528996 &
wait
verify cain-elias.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/cain-elias/attires/attire1/model-rigged-cdn.glb" 5df2af9bfb446555cba1b934c782aaaee6738774 16373968 &
verify gashadokuro.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/kuma/attires/attire1/source/gashadokuro-a1-rigged-cdn.glb" eff812d12d3ca5a9ef2e6aa714a6b62af9ef47b0 18600856 &
verify menajerii.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/vixen/attires/attire1/model-rigged-noplane-cdn.glb" 1f0d65d54d13b07f95a525444a855fbb4f322fbc 13659760 &
verify kt-attire1.glb "https://cdn.jsdelivr.net/gh/mhvnsnt/western-heart@main/roster/king-tyrant/attires/attire1/model-rigged-cdn.glb" e5efa2857d0e473d6ac610440698c96e5c67c1d8 15083972 &
wait
echo ALLDONE
