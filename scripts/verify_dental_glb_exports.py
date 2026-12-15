"""Re-import each public dental GLB in a clean Blender scene and record checks."""
import bpy
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODEL_DIR = os.path.join(ROOT, "apps", "web", "public", "models")
OUT = os.path.join(ROOT, "artifacts", "dental_asset_reimport_report.json")
FILES = [
    "hero-tooth.glb", "dental-implant.glb", "tooth-anatomy.glb",
    "crowns-bridges.glb", "tooth-filling.glb", "tooth-extraction.glb",
    "dental-braces.glb", "clear-aligner.glb", "complete-denture.glb",
    "laser-equipment.glb", "pediatric-anatomy.glb", "scaling-instruments.glb",
    "teeth-whitening.glb", "dental-chair.glb", "exam-instruments.glb",
]

results = []
for filename in FILES:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for action in list(bpy.data.actions):
        if action.users == 0:
            bpy.data.actions.remove(action)
    path = os.path.join(MODEL_DIR, filename)
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    used_materials = {slot.material for obj in meshes for slot in obj.material_slots if slot.material}
    materials = {}
    for mat in used_materials:
        alpha = None
        transmission = None
        metallic = None
        roughness = None
        if mat.use_nodes:
            shader = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if shader:
                alpha = float(shader.inputs["Alpha"].default_value)
                transmission = float(shader.inputs["Transmission Weight"].default_value) if "Transmission Weight" in shader.inputs else None
                metallic = float(shader.inputs["Metallic"].default_value)
                roughness = float(shader.inputs["Roughness"].default_value)
        materials[mat.name] = {
            "alpha": alpha,
            "transmission": transmission,
            "metallic": metallic,
            "roughness": roughness,
            "renderMethod": getattr(mat, "surface_render_method", None),
        }
    points = []
    for obj in meshes:
        points.extend(obj.matrix_world @ vertex.co for vertex in obj.data.vertices)
    if points:
        mins = [min(p[i] for p in points) for i in range(3)]
        maxs = [max(p[i] for p in points) for i in range(3)]
        dimensions = [round(maxs[i] - mins[i], 5) for i in range(3)]
    else:
        dimensions = [0, 0, 0]
    results.append({
        "file": filename,
        "bytes": os.path.getsize(path),
        "meshCount": len(meshes),
        "objectNames": sorted(obj.name for obj in bpy.context.scene.objects),
        "dimensionsXYZ": dimensions,
        "normalsFiniteAndUnit": all(
            all(__import__("math").isfinite(float(c)) for c in poly.normal)
            and abs(poly.normal.length - 1.0) < 0.01
            for obj in meshes for poly in obj.data.polygons
        ),
        "materials": materials,
        "animationActions": sorted(a.name for a in bpy.data.actions if a.users > 0),
    })

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"blenderVersion": bpy.app.version_string, "files": results}, f, indent=2)
print("DENTAL_GLB_REIMPORT_REPORT", OUT)
