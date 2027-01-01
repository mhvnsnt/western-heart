# T7 hit reaction renders (2026-12-14)

Every T7-pack move that can hit (3,072 of 3,093 rows) plays its own Tekken 7 reaction, all 36,864 situations, 423 packed clips (game/assets/anim/t7/hit-reactions/). The other 21 rows are King walk, step, crouch-dash and Ki Charge moves with no hit in T7; the 14 of them that deal damage in the game use King's own T3 reaction records.

Clay renders: tools/anim/clay_render.mjs --fighter kai --clips 't7r:<pack key>' (front and side view per frame pair), through the game's own retarget (t3anims.js t7HitReactionRetargetSync). Looked at each: front face hit snaps the head back and recovers; block raises the guard; crouch block guards low; left and right swing the head to the struck side; back hit bends forward; 157 and 1201 knock down; motbin_0 (sDw_katay_PIN) blows the body to the floor.

| file | sha256 |
|---|---|
| dio-common_1201-fall.png | c62e7f41b4d3221bfd4f2ba74ad6c64efcbd9c743bc0502a062f475b5b037d14 |
| kai-back-common_753.png | f29d130d0178e573f6b226f5a23d9dbae4a572f666d6083ecf4cbbe88133d58d |
| kai-block-common_396.png | c63cf7f18baf7615c6ee5dae6796314eccd090a61b991c6b18cd6721bad62cc9 |
| kai-blowaway-edd-motbin_0.png | 436415d2459db71f0dcd9843c038e53f8a3a5271f743854cc2ad035855bdbc10 |
| kai-common_157-knockback.png | 78c92ca77189a03f094b5bd710e583737d3348adce23329e6aa0c5868ceedd0e |
| kai-common_750-face-hit.png | 0baf81bb4fc9746bf92fe49f25eced336e76cb1c2062942bededcaf9b8c7ec0b |
| kai-crouch-block-common_309.png | ca13ec2d439a96fbe9d137afe5e31d9b181d6b9631b7629b90dfb66d961ba52b |
| kai-front-common_1299.png | c5c63a10af9b061824055171e1b9b49587ff0ffbfb5e3bf3b12ceb58b3c547d6 |
| kai-left-common_1314.png | 6edcd99da57560fcbccb0dd5a58e6c275ecb7a64df2c077ba940d6eb422b3e2f |
| kai-right-common_1337.png | 3eaefd468432084d5d7421b699b70dd2bb308f23d467a13e1dabf2d8d6591da3 |
| kai-left-common_1314.mp4 | dddfe894109e1943fb5c70ed6ee434f046301900c098ac02286f9bc652465a4d |
