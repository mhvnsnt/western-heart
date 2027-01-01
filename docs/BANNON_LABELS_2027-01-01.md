# Bannon labels — fat vs default muscular (owner 2027-01-01 17:13-17:15 CST)

Owner correction, applies EVERYWHERE (Bannon game, Western Heart, Brutal Fist, 8-bit Hero):
the skull-mask Bannon with the belly is **fat Bannon**. The other model is the
**default muscular Bannon**. Lanes kept calling the fat one muscular because of its
filename. That filename label is WRONG.

| Label (use this) | Source files | Look |
|---|---|---|
| **Fat Bannon** | `BANNON_muscular.glb`, `BANNON_muscular_skinned.glb`, `BANNON_muscular_rig28.glb`, `BANNON_muscular_rigready.glb` (+ `_FIXED` derivatives) | skull mask, belly, black shorts, knee pads, boots, dreadlocks |
| **Default muscular Bannon** | `BANNON.glb` | the default Bannon, defined muscle, black trunks, knee pads, boots, dreadlocks |

Rules:
- Any file/slug/doc saying `muscular` for the skull-mask belly model = fat Bannon. Never call it muscular.
- `bannon-muscular` slug in old pairs/audits/inventories = fat Bannon. `bannon-default` = default muscular Bannon.
- Default Bannon anywhere = muscular `BANNON.glb` unless owner says fat Bannon.
- Correct the label in docs/registries/inventories on sight; do not rename model files blindly (paths are wired), label them.

— Muse Ashes
