# Blender Mantaflow FLIP hero bake (free, GPL Blender) -> Alembic/VAT for WH.
# Run: blender -b --python blender_mantaflow_bake.py -- --preset blackOoze
# Viscous ooze: high viscosity, surface tension, FLIP ratio 0.97 (PIC/FLIP),
# mesh via OpenVDB level-set in Blender; export Alembic sequence.
# — Muse Cape
import bpy, sys
argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
preset = argv[argv.index("--preset")+1] if "--preset" in argv else "blackOoze"
PRESETS = {  # viscosity exponent/base per Blender liquid domain
 "blackOoze": dict(visc_exp=3, visc_base=8.0, tension=0.9, density=1400),
 "blood": dict(visc_exp=0, visc_base=0.004, tension=0.058, density=1060),
 "water": dict(visc_exp=0, visc_base=0.001, tension=0.072, density=1000),
 "slime": dict(visc_exp=2, visc_base=2.5, tension=0.7, density=1100),
}
p = PRESETS[preset]
bpy.ops.wm.read_factory_settings(use_empty=True)
# domain
bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 1))
dom = bpy.context.object; dom.name = "LiquidDomain"
mod = dom.modifiers.new("Fluid", "FLUID"); mod.fluid_type = "DOMAIN"
d = mod.domain_settings
d.domain_type = "LIQUID"; d.resolution_max = 256
d.use_flip_particles = True; d.flip_ratio = 0.97
d.use_viscosity = True; d.viscosity_exponent = p["visc_exp"]; d.viscosity_base = p["visc_base"]
d.use_surface_tension = True; d.surface_tension = p["tension"]
d.use_mesh = True; d.mesh_scale = 2; d.use_spray_particles = True
d.cache_type = "ALL"; d.cache_frame_start = 1; d.cache_frame_end = 240
# emitter (Retsu chest-mouth / Rin mouth position authored per character)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.08, location=(0, 0, 1.7))
em = bpy.context.object; em.name = "OozeEmitter"
m2 = em.modifiers.new("Fluid", "FLUID"); m2.fluid_type = "FLOW"
m2.flow_settings.flow_type = "LIQUID"; m2.flow_settings.flow_behavior = "INFLOW"
m2.flow_settings.velocity_normal = -0.05
bpy.context.scene.frame_end = 240
bpy.ops.fluid.bake_all()
bpy.ops.wm.alembic_export(filepath=f"liquid-{preset}.abc", start=1, end=240)
print("BAKED", preset, p)
