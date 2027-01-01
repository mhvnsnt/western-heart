# Cipher old select card — saved alternate exact (2026-12-26)

Owner direction: Cipher is another stretched-mouth card that looks cool, and
his old card should be saved in case a new card drifts too much.

The current default card on main, `game/assets/portraits/bf-cipher.png`, is
saved byte-for-byte as the alternate
`game/assets/portraits/bf-cipher-alt-old.png`. No resample, recolor, crop, or
other processing was applied. The default card is unchanged by this lane; a
future improved-body/new card must preserve the stretched-mouth character or
fall back to this exact alternate.

| Field | Value |
|---|---|
| Fighter | Cipher (`bf-cipher`) |
| Saved trait | stretched mouth |
| Role | `alternate-old` |
| Alternate | `game/assets/portraits/bf-cipher-alt-old.png` |
| Proof copy | `docs/proof/cipher-old-card-alt/bf-cipher-alt-old.png` |
| Dimensions | 320×320 |
| Bytes | 123134 |
| SHA-256 | `64cc2952dc86f3a56be495e4d49f62e58dcf717e086c9ad560549630151df239` |
| Source blob on main | `a570aa93fdf58dc815f51de8840b4ecc1595f17c` |

Registry: `game/data/cipher-old-card-alt-20261226.json`.
Gate: `game/tests/cipher-old-card-alt.test.mjs` FAILS if the alternate or its
proof copy changes by even one byte. The gate deliberately does not require
the future default card to stay identical, because this file exists precisely
so the old card survives a new default.

— Muse Cape
