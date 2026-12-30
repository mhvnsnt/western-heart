#!/usr/bin/env bash
# Re-pull pinned Tekken 8 pre-done tools/mapping (Muse Fringe, 2026-12-30).
# Lawful community/official releases only. No AES keys, no game content.
set -euo pipefail; mkdir -p downloads; cd downloads
for f in T8_mapping_01_28_2026.usmap MSL_PRP_SKT.7z umodel_win32_t8.7z io_scene_gltf2_ue4.zip Weight_Transfer.py Duplicate_IP_Tool_for_T8_Modders.7z Duplicate_Place_Assets_Create_CI.7z search_json.py RenameWith_P.bat; do
  gh api "repos/CDDTreborn/Tekken-8-Resources/contents/$f" --jq .download_url | xargs -r curl -sL -o "$f"; done
gh release download v0.1.5 -R trumank/retoc -p 'retoc_cli-x86_64-unknown-linux-gnu.tar.xz' -p 'retoc_cli-x86_64-pc-windows-msvc.zip' --clobber
gh release download v0.2.3 -R trumank/repak -p 'repak_cli-x86_64-unknown-linux-gnu.tar.xz' --clobber
gh release download v1.1.0 -R atenfyr/UAssetGUI -p 'UAssetGUI.exe' --clobber
gh release download nov-2026 -R 4sval/FModel -p 'FModel.zip' --clobber
sha256sum *
