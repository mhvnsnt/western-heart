# Studio tools manifest — 2026-12-20

Mars order 2026-12-20: Tahoma2D and the other free animation tools live in the
repos that need them, so agents stop re-downloading, deleting, and
re-downloading them.

STATUS: the tools now live IN THIS REPO as 40MiB parts under
`production/tools/studio-tools-20261220/` (13 parts: Tahoma2D 8, Synfig 3,
Pencil2D 2). The earlier release-asset plan (tag `studio-tools-20261220`,
still present, 0 assets) was abandoned: the upload host is not covered by the
registered credential and Mars declined to re-enter a key. In-repo parts are
the way around — same goal, tools live in the repo. GitHub's blob API rejects
blobs over ~50MB, hence 40MiB parts.

| File | Bytes | sha256 (full file, after reassembly) |
| --- | ---: | --- |
| Tahoma2D-linux-clang-1.6.3.tar.gz | 328382822 | `6ca474922bfb86cf601b5c0e484461a5b7122000ced96a107a413abbb9cf1561` |
| SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage | 115539968 | `b85aabc26f690a0c150d2143c656c17f358b73abbedf8d01007f15a7a95740e9` |
| pencil2d-linux-amd64-v0.7.2.AppImage | 60471800 | `4034b036258b6a13d4540911ebce085f31ee18a9dacf438845ac71998d42ff91` |

Versions: Tahoma2D 1.6.3 (linux clang tarball), Synfig Studio
1.5.5-2026.03.15 (AppImage), Pencil2D 0.7.2 (AppImage).

## Parts (in `production/tools/studio-tools-20261220/`)

| Part | Bytes | sha256 | git blob SHA |
| --- | ---: | --- | --- |
| SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage.part01 | 41943040 | `63246be497adbf23e97bed79ec54622cfadb9dbc907b89403aabb24915b16e74` | `fc7702a22cf93f606c52efbd0ffffa4349709355` |
| SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage.part02 | 41943040 | `78a4be711f765f8be85089bef02137dee2c4c838ae5e11c4baa15526d21f4871` | `04ba2bba6c2f0e6cc3de30ea159a040e267412bb` |
| SynfigStudio-1.5.5-2026.03.15-linux64-79bf7.appimage.part03 | 31653888 | `c5e451b81abef42a8b22b8b17cf5d78ab546cd0a12bb76fd3a755e95188e9eda` | `fd46480fe061dccdbccea8009705df00cc767dc2` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part01 | 41943040 | `77762ddc2ef43a61ce2148cbfd96288e86e971046a24318ee42a09e0b09ae234` | `0fe3ef29844fdbcc62dd9a585d069a1f085412f4` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part02 | 41943040 | `3d5fda02a12fbdc2784c63824da91f73c823c3427217738f9b21b49ebb6aa78b` | `6c11b76819e720739bd35d0153caf28ec9f452ac` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part03 | 41943040 | `82fba3a3c94bd74acd36aba5ceda065f34e9a241e6e73aba400b99e81999c2bd` | `2b56e79288794d7c04958d79f88163830e53d75e` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part04 | 41943040 | `22778033d4b8c8731d537d6012774e841f0b8988575a2d5d2145f53fae3595e4` | `13d7b56f77c31bced74077e6ced3e0947c656fdd` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part05 | 41943040 | `1f5986b86ff0af9fd19dc5b77933e5f1a5751aab30eb8071ff689b2d0f0b34ca` | `1e4e71b16dba2e0e2e6f2075fd0f8b178212bfc1` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part06 | 41943040 | `c121feaf18969be6dcffddadc79ae2a030f137a2111e9dda8a3929717da0b627` | `bbd2bcb5cb9d3b3af0a508068bfaba1298b3a28c` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part07 | 41943040 | `4aca1fd543c0bcae90f8392629e7a9643d8fe2f60352626efbee8b5e6e3565d8` | `4f7b71717a71b91af6c7705d918400500f2c3427` |
| Tahoma2D-linux-clang-1.6.3.tar.gz.part08 | 34781542 | `b8b9f280b3d01bef456e21210d654013e6f9a1aaea533bbdd198bd3f99473e97` | `0b179bbc660dd175e843b79fc85f56ef09ae3679` |
| pencil2d-linux-amd64-v0.7.2.AppImage.part01 | 41943040 | `a61904d6887f945b790e19faba9c20c50ed3e05fa97b2dff8c39c9bc169584b4` | `37631e34e1785c939ace27ac3272454f08664cd6` |
| pencil2d-linux-amd64-v0.7.2.AppImage.part02 | 18528760 | `7781336f39bc1072774f02782a97d171c6b92ee639b3228a732c138a4ae41c66` | `d7b2a0cdb4c512e7dee28b33a8a3c617197689f3` |

Reassemble in part order: `cat <file>.part01 <file>.part02 ... > <file>`,
then verify the full-file sha256 above. `fetch-studio-tools.sh` does this.

## Rules for every agent

1. Check `~/workspace/tools-industry/` FIRST. If the file is there and its
   sha256 matches this manifest, use it — download nothing.
2. Only if a tool is missing, reassemble it from this repo's parts, e.g. with
   `production/tools/fetch-studio-tools.sh` (uses a local clone's parts if
   present, else raw URLs from this repo). Never re-download these tools
   from the internet.
3. Verify full-file sha256 after reassembly, before use. A mismatch means
   stop and report, never use the file.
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
