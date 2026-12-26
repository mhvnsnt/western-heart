# Houdini Apprentice FLIP hero bake (free non-commercial; Indie/commercial
# for shipping bakes) -> OpenVDB level-set mesh sequence / Alembic.
# Run: hython houdini_flip_bake.py blackOoze
# Graph: FLIP Object (viscosity 8 Pa.s, surface tension 0.9) -> FLIP Solver
# (viscosity by attribute, reseeding) -> Particle Fluid Surface (OpenVDB
# SDF, anisotropic smoothing Yu&Turk) -> Alembic ROP. — Muse Cape
import sys
try:
    import hou
except ImportError:
    print("hython required (Houdini Apprentice free)"); raise SystemExit(2)
preset = sys.argv[1] if len(sys.argv) > 1 else "blackOoze"
obj = hou.node("/obj")
geo = obj.createNode("geo", f"liquid_{preset}")
flip = geo.createNode("flipobject", "flip_object")
flip.parm("viscosity").set(8.0 if preset == "blackOoze" else 0.001)
flip.parm("surfacetension").set(0.9 if preset == "blackOoze" else 0.072)
solver = geo.createNode("flipsolver", "flip_solver")
solver.setInput(0, flip)
surf = geo.createNode("particlefluidsurface", "openvdb_surface")
surf.setInput(0, solver)
rop = geo.createNode("alembic", "export_abc")
rop.parm("filename").set(f"$HIP/liquid-{preset}.abc")
rop.setInput(0, surf)
print("Houdini FLIP graph built:", preset)
