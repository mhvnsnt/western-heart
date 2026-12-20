# Studio tools manifest — 2026-12-20

Mars order 2026-12-20: Tahoma2D and the other free animation tools live in the
repos that need them, so agents stop re-downloading, deleting, and
re-downloading them. The binaries are GitHub Release assets on tag
`studio-tools-20261220` in this repo (git files are capped at 100MB; release assets are not):

https://github.com/mhvnsnt/western-heart/releases/tag/studio-tools-20261220

| File | Bytes | sha256 | Release download URL |
| --- | ---: | --- | --- |
| Tahoma2D-linux-clang-1.6.3.tar.gz | 328382822 | `6ca474922bfb86cf601b5c0e484461a5b7122000ced96a107a413abbb9cf1561` | https://github.com/mhvnsnt/western-heart/releases/download/studio-tools-20261220/Tahoma2D-linux-clang-1.6.3.tar.gz |
| SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage | 115539968 | `b85aabc26f690a0c150d2143c656c17f358b73abbedf8d01007f15a7a95740e9` | https://github.com/mhvnsnt/western-heart/releases/download/studio-tools-20261220/SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage |
| pencil2d-linux-amd64-v0.7.2.AppImage | 60471800 | `4034b036258b6a13d4540911ebce085f31ee18a9dacf438845ac71998d42ff91` | https://github.com/mhvnsnt/western-heart/releases/download/studio-tools-20261220/pencil2d-linux-amd64-v0.7.2.AppImage |

Versions: Tahoma2D 1.6.3 (linux clang tarball), Synfig Studio
1.5.5-2026.03.15 (AppImage), Pencil2D 0.7.2 (AppImage).

## Rules for every agent

1. Check `~/workspace/tools-industry/` FIRST. If the file is there and its
   sha256 matches this manifest, use it — download nothing.
2. Only if a tool is missing, fetch it from this repo's release (URLs above),
   e.g. with `production/tools/fetch-studio-tools.sh`. Never re-download
   these tools from the internet.
3. Verify sha256 after any fetch, before use. A mismatch means stop and
   report, never use the file.
4. Extract into `~/workspace/tools-industry/` (Tahoma2D working copy:
   `~/workspace/tools-industry/tahoma2d-1.6.3/`). NEVER extract into /tmp —
   a 509MB Tahoma2D extraction filled the 512MB /tmp on 2026-12-20 and
   choked every repo agent.
5. Never delete the working copy or the tarballs/AppImages to "free space";
   they are the studio's installed tools. Disc cleanup rules still apply to
   verified duplicates only.

## Running Tahoma2D headless

Tahoma2D needs a `libOpenGL.so.0` -> `libGL.so.1` symlink on its library
path (the VM ships libGL but not libOpenGL), and Qt offscreen:

```bash
mkdir -p ~/workspace/tools-industry/syslibs
ln -sf /usr/lib/x86_64-linux-gnu/libGL.so.1 ~/workspace/tools-industry/syslibs/libOpenGL.so.0
LD_LIBRARY_PATH=~/workspace/tools-industry/syslibs:$LD_LIBRARY_PATH \
  QT_QPA_PLATFORM=offscreen \
  ~/workspace/tools-industry/tahoma2d-1.6.3/Tahoma2D.AppImage --help
```

(Adjust the libGL path if `ldconfig -p | grep libGL.so.1` shows another.)

Status 2026-12-20: release created; asset upload pending credential host registration for uploads.github.com (401 until then). Local copies in ~/workspace/tools-industry are authoritative meanwhile.

Fetch script: `production/tools/fetch-studio-tools.sh`.

Owner order recorded in PR #1928.
