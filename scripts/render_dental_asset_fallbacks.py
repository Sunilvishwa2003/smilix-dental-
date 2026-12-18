"""Render square WebP fallbacks and the wide hero from the editable pack scene."""
import bpy
import sys
import os
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BLEND = os.path.join(ROOT, "apps", "web", "public", "models", "smilix-dental-models.blend")
OUT = os.path.join(ROOT, "apps", "web", "public", "assets", "models")
ASSETS = [
    ("01 | Hero porcelain tooth", "hero-tooth"),
    ("02 | Dental implant explorer", "dental-implant"),
    ("03 | Tooth anatomy cross section", "tooth-anatomy"),
    ("04 | Crowns and bridge", "crowns-bridges"),
    ("05 | Tooth filling", "tooth-filling"),
    ("06 | Tooth extraction education", "tooth-extraction"),
    ("07 | Fixed orthodontic braces", "dental-braces"),
    ("08 | Transparent clear aligner", "clear-aligner"),
    ("09 | Complete dentures", "complete-denture"),
    ("10 | Dental laser equipment", "laser-equipment"),
    ("11 | Pediatric tooth anatomy", "pediatric-anatomy"),
    ("12 | Cleaning and scaling tools", "scaling-instruments"),
    ("13 | Teeth whitening visualization", "teeth-whitening"),
    ("14 | Modern dental treatment chair", "dental-chair"),
    ("15 | Dental examination instruments", "exam-instruments"),
]

bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene
camera = scene.camera
rotation = camera.rotation_euler.to_matrix()
view_direction = rotation @ Vector((0, 0, 1))
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.quality = 88
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = 1024
scene.render.resolution_y = 1024

selected = set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
for collection_name, basename in ASSETS:
    if selected and basename not in selected:
        continue
    target = bpy.data.collections.get(collection_name)
    if not target:
        raise RuntimeError("Missing asset collection: " + collection_name)
    for candidate, _ in ASSETS:
        bpy.data.collections[candidate].hide_render = candidate != collection_name
    coords = []
    for obj in target.all_objects:
        if obj.type not in {"MESH", "CURVE", "SURFACE", "META", "FONT"}:
            continue
        coords.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
    if not coords:
        raise RuntimeError("Empty asset collection: " + collection_name)
    camera.rotation_euler = rotation.to_euler()
    if basename == "hero-tooth":
        camera.rotation_euler = (1.25, 0, .16)
        coords = [obj.matrix_world @ v.co for obj in target.all_objects if obj.type == 'MESH' for v in obj.data.vertices]
    view_direction = camera.rotation_euler.to_matrix() @ Vector((0,0,1))
    inv = camera.rotation_euler.to_matrix().inverted()
    projected = [inv @ point for point in coords]
    projected_center = Vector((
        (min(p.x for p in projected) + max(p.x for p in projected)) / 2,
        (min(p.y for p in projected) + max(p.y for p in projected)) / 2,
        (min(p.z for p in projected) + max(p.z for p in projected)) / 2,
    ))
    center = camera.rotation_euler.to_matrix() @ projected_center
    if basename == "hero-tooth":
        bpy.ops.object.light_add(type='AREA', location=center + Vector((-1,-4,-2)))
        fill = bpy.context.object
        fill.rotation_euler = (center - fill.location).to_track_quat('-Z', 'Y').to_euler()
        fill.data.energy = 280
        fill.data.size = 5
        fill.data.color = (.85, .96, 1)
    projected = [p - projected_center for p in projected]
    span_x = max(p.x for p in projected) - min(p.x for p in projected)
    span_y = max(p.y for p in projected) - min(p.y for p in projected)
    aspect = scene.render.resolution_x / scene.render.resolution_y
    camera.data.ortho_scale = max(span_x, span_y * aspect) * 1.16
    camera.location = center + view_direction * 8
    scene.render.filepath = os.path.join(OUT, basename + ".webp")
    bpy.ops.render.render(write_still=True)
    print("DENTAL_FALLBACK_RENDER", basename, scene.render.filepath, scene.render.resolution_x, scene.render.resolution_y)

    if basename == "hero-tooth":
        scene.render.resolution_x = 1600
        scene.render.resolution_y = 900
        aspect = scene.render.resolution_x / scene.render.resolution_y
        camera.data.ortho_scale = max(span_x, span_y * aspect) * 1.12
        camera.location = center + view_direction * 8
        scene.render.filepath = os.path.join(OUT, "hero-tooth-wide.webp")
        bpy.ops.render.render(write_still=True)
        print("DENTAL_FALLBACK_RENDER", "hero-tooth-wide", scene.render.filepath, 1600, 900)
        bpy.data.objects.remove(fill, do_unlink=True)
        scene.render.resolution_x = 1024
        scene.render.resolution_y = 1024

for collection_name, _ in ASSETS:
    bpy.data.collections[collection_name].hide_render = False
