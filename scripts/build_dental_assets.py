import bpy
import math
import os
import sys
import runpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ASSET_DIR = os.path.join(ROOT, 'apps', 'web', 'public', 'models')
FALLBACK_DIR = os.path.join(ROOT, 'apps', 'web', 'public', 'assets', 'models')
os.makedirs(ASSET_DIR, exist_ok=True)
os.makedirs(FALLBACK_DIR, exist_ok=True)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for block in bpy.data.collections:
    if block.name != 'Collection' and block.users == 0:
        bpy.data.collections.remove(block)
scene = bpy.context.scene
render_engines=[item.identifier for item in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
scene.render.engine='BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in render_engines else ('BLENDER_EEVEE' if 'BLENDER_EEVEE' in render_engines else 'CYCLES')
scene.render.resolution_x = 1200
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 88
scene.render.film_transparent = True
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'

def mat(name, color, metallic=0.0, roughness=0.25, coat=0.25, transmission=0.0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    shader = next(node for node in material.node_tree.nodes if node.type == 'BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Coat Weight'].default_value = coat
    if 'Transmission Weight' in shader.inputs:
        shader.inputs['Transmission Weight'].default_value = transmission
    return material

porcelain = mat('Porcelain | warm translucent enamel', (0.91, 0.96, 0.95), roughness=0.18, coat=0.55, transmission=0.05)
dentin = mat('Dentin | ivory cream', (0.78, 0.53, 0.30), roughness=0.32, coat=0.15)
pulp = mat('Pulp | coral vascular tissue', (0.68, 0.11, 0.15), roughness=0.36, coat=0.08)
gum = mat('Gingiva | muted rose', (0.65, 0.24, 0.28), roughness=0.4, coat=0.1)
titanium = mat('Implant | brushed titanium', (0.40, 0.54, 0.58), metallic=0.92, roughness=0.24, coat=0.18)
gold = mat('Implant collar | champagne titanium', (0.62, 0.43, 0.21), metallic=0.82, roughness=0.22)
clear = mat('Clear aligner | transparent polymer', (0.48, 0.86, 0.86), roughness=0.12, coat=0.5, transmission=0.28)
clear.diffuse_color=(.48,.86,.86,.30)
clear.surface_render_method='BLENDED'
next(node for node in clear.node_tree.nodes if node.type=='BSDF_PRINCIPLED').inputs['Alpha'].default_value=.30
composite = mat('Composite | polished restorative resin', (0.88, 0.90, 0.82), roughness=0.19, coat=0.45)
caries = mat('Cavity | prepared tooth reference', (0.23, 0.11, 0.08), roughness=0.5, coat=0.02)
steel = mat('Instrument | surgical stainless steel', (0.60, 0.70, 0.72), metallic=0.94, roughness=0.21, coat=0.12)
gum_acrylic = mat('Denture | polished gingival acrylic', (0.57, 0.18, 0.24), roughness=0.23, coat=0.34)
screen = mat('Equipment | deep glass display', (0.025, 0.10, 0.13), metallic=0.18, roughness=0.14, coat=0.6)
laser_light = mat('Laser | cyan emitter', (0.10, 0.85, 0.94), metallic=0.06, roughness=0.12, coat=0.2)
warm_porcelain = mat('Whitening | warm enamel reference', (0.78, 0.65, 0.44), roughness=0.23, coat=0.42)

def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

def move_to(obj, col):
    for old in list(obj.users_collection): old.objects.unlink(obj)
    col.objects.link(obj)
    return obj

def loft(name, profile, material, col, segments=64, sector=None, lobes=0.0, smooth=True):
    verts, faces, centers = [], [], []
    start, end = sector if sector else (0.0, math.tau)
    for j, ring in enumerate(profile):
        z, rx, ry, cx, cy = ring
        base=len(verts)
        for i in range(segments + 1 if sector else segments):
            a = start + (end-start)*i/segments
            lobe = 1.0 + lobes * math.cos(4*a + 0.22) * max(0.0, min(1.0, (z - profile[0][0]) / max(0.01, profile[-1][0] - profile[0][0])))
            verts.append((cx + rx*lobe*math.cos(a), cy + ry*lobe*math.sin(a), z))
        if sector:
            centers.append(len(verts))
            verts.append((cx,cy,z))
    width = segments + 2 if sector else segments
    for j in range(len(profile)-1):
        for i in range(segments):
            a = j*width+i; b = j*width+((i+1)%width)
            faces.append((a,b,b+width,a+width))
    if sector:
        for i in range(segments):
            faces.append((centers[0],i+1,i))
            top=(len(profile)-1)*width
            faces.append((centers[-1],top+i,top+i+1))
    mesh=bpy.data.meshes.new(name+' | mesh'); mesh.from_pydata(verts, [], faces); mesh.materials.append(material); mesh.update()
    obj=bpy.data.objects.new(name, mesh); col.objects.link(obj)
    if smooth:
        for face in mesh.polygons: face.use_smooth=True
    return obj

def crown_profile(zbase=0):
    return [(zbase,0.34,0.29,0,0),(zbase+.08,.43,.35,0,0),(zbase+.28,.51,.40,0,0),(zbase+.64,.57,.44,0,0),(zbase+.98,.54,.43,0,0),(zbase+1.22,.43,.36,0,0),(zbase+1.40,.25,.24,0,0),(zbase+1.46,.08,.10,0,0)]

def roots(col, prefix, material, scale=1.0):
    for idx, (cx, cy, tilt) in enumerate([(-.18,0,-.08),(.18,.02,.07),(0,.12,0)]):
        prof=[(-1.30*scale,.025,.03,cx+tilt,-.02+cy),(-1.12*scale,.09,.10,cx+tilt*.8,-.01+cy),(-.82*scale,.15,.15,cx+tilt*.5,cy),(-.50*scale,.21,.19,cx,cy),(-.20*scale,.27,.23,cx*.5,cy), (0,.34,.29,0,0)]
        loft(f'{prefix} | root {idx+1}', prof, material, col, segments=40)

def cylinder(name, radius, depth, location, material, col, vertices=64, bevel=0.035):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj=bpy.context.object; obj.name=name; move_to(obj,col)
    obj.data.materials.append(material)
    for face in obj.data.polygons: face.use_smooth=True
    if bevel:
        mod=obj.modifiers.new('Micro bevels','BEVEL'); mod.width=bevel; mod.segments=3
        obj.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return obj

def helix(name, radius, z0, z1, pitch, material, col, tube=0.045):
    coords=[]; steps=max(40,int((z1-z0)/pitch*32))
    for i in range(steps+1):
        t=i/steps; a=t*(z1-z0)/pitch*math.tau
        r=radius*(1-0.16*t)
        coords.append((r*math.cos(a), r*math.sin(a), z0+(z1-z0)*t))
    curve=bpy.data.curves.new(name+' | thread','CURVE'); curve.dimensions='3D'; curve.resolution_u=2
    spline=curve.splines.new('POLY'); spline.points.add(len(coords)-1)
    for p, co in zip(spline.points,coords): p.co=(*co,1)
    curve.bevel_depth=tube; curve.bevel_resolution=3
    obj=bpy.data.objects.new(name,curve); col.objects.link(obj); obj.data.materials.append(material)
    return obj

def rounded_box(name, location, size, material, col, bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj=bpy.context.object; obj.name=name; move_to(obj,col); obj.dimensions=size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    if bevel:
        mod=obj.modifiers.new('Soft manufactured edges','BEVEL'); mod.width=bevel; mod.segments=4
        obj.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return obj

def sphere(name, location, scale, material, col, segments=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=max(16,segments//2), location=location)
    obj=bpy.context.object; obj.name=name; move_to(obj,col); obj.scale=scale; obj.data.materials.append(material)
    for face in obj.data.polygons: face.use_smooth=True
    return obj

def tube(name, points, radius, material, col, resolution=4):
    curve=bpy.data.curves.new(name+' | swept profile','CURVE'); curve.dimensions='3D'; curve.resolution_u=16
    spline=curve.splines.new('BEZIER'); spline.bezier_points.add(len(points)-1)
    for point, co in zip(spline.bezier_points, points):
        point.co=co; point.handle_left_type='AUTO'; point.handle_right_type='AUTO'
    curve.bevel_depth=radius; curve.bevel_resolution=resolution
    obj=bpy.data.objects.new(name,curve); col.objects.link(obj); obj.data.materials.append(material)
    return obj

def arch_crown(name, col, x, y, z, sx=.47, sy=.62, sz=.5, material=porcelain, lobes=.12):
    profile=[(z+(ring[0]-z)*sz,ring[1]*sx,ring[2]*sy,x,y) for ring in crown_profile(z)]
    return loft(name,profile,material,col,segments=40,lobes=lobes)

def arch_points(count=10, spacing=.34, y_scale=.13):
    points=[]
    for i in range(count):
        x=(i-(count-1)/2)*spacing
        points.append((x,abs(x)**1.7*y_scale))
    return points

# 01 — standalone hero molar: anatomically recognizable crown, two tapered roots.
hero=collection('01 | Hero porcelain tooth')
def hero_molar(col):
    # Rounded rectangular crown. Concentric rings continue across the chewing
    # surface so the four cusps and the grooves between them form one mesh.
    vertices, faces = [], []
    count = 128
    rings = [(.12,-.32),(.52,-.29),(.73,-.19),(.81,-.05),
             (.88,.12),(.98,.39),(1,.60),(.98,.76),(.92,.88)]
    rings += [(r/48,.90) for r in range(43,0,-1)]
    for radius, height in rings:
        for k in range(count):
            angle = math.tau*k/count
            u,v = math.cos(angle),math.sin(angle)
            x = radius*.99*math.copysign(abs(u)**.76,u)
            y = radius*.80*math.copysign(abs(v)**.80,v)
            # A shallow buccal groove continues down from the central fissure.
            groove=math.exp(-((x+.06*math.sin(4*y))/.13)**2)
            blend=max(0,min(1,(height-.20)/.69))
            y *= 1-.095*groove*blend
            x *= 1-.035*blend*math.exp(-(y/.17)**2)
            relief=sum(h*math.exp(-((x-cx)/.39)**2-((y-cy)/.34)**2)
                       for cx,cy,h in [(-.51,-.42,.34),(.49,-.40,.29),
                                       (-.49,.40,.31),(.47,.38,.25)])
            z=height+blend*(relief-.085*groove-.055*math.exp(-((y+.04*math.sin(7*x))/.085)**2))
            vertices.append((x,y,z))
    for j in range(len(rings)-1):
        for k in range(count):
            i=j*count+k
            n=j*count+(k+1)%count
            faces.append((i,n,n+count,i+count))
    faces.extend([tuple(reversed(range(count))),tuple(range(len(vertices)-count,len(vertices)))])
    mesh=bpy.data.meshes.new('Molar chewing surface')
    mesh.from_pydata(vertices,[],faces)
    obj=bpy.data.objects.new('Hero molar',mesh)
    col.objects.link(obj)
    # Merge curved, divergent roots at the cervical neck to avoid visible seams.
    for side,depth in [(-1,1.57),(1,1.45)]:
        profile=[]
        for k in range(49):
            t=k/48
            width=.46*(1-t**1.45)**.56+.012
            center=side*(.35+.37*t+.045*math.sin(math.pi*t))+.07*t*t
            profile.append((.17-depth*t,width,width*1.33,center,.08*math.sin(4*t+side)))
        root=loft('Molar root',list(reversed(profile)),porcelain,col,segments=48)
        # Close both ends before voxel union so the tips stay rounded.
        import bmesh
        bm=bmesh.new()
        bm.from_mesh(root.data)
        bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
        bm.to_mesh(root.data)
        bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    for part in col.objects: part.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.join()
    obj.data.remesh_voxel_size=.021
    bpy.ops.object.voxel_remesh()
    smooth=obj.modifiers.new('Blend root junctions','SMOOTH')
    smooth.factor=.75
    smooth.iterations=12
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    simplify=obj.modifiers.new('Web mesh','DECIMATE')
    simplify.ratio=.16
    bpy.ops.object.modifier_apply(modifier=simplify.name)
    obj.data.materials.clear()
    enamel=mat('Hero | warm ivory enamel',(.93,.96,1),roughness=.31,coat=.20)
    obj.data.materials.append(enamel)
    for face in obj.data.polygons: face.use_smooth=True
hero_molar(hero)

# 02 — exploded dental implant, independently named parts with animation-ready origins.
implant=collection('02 | Dental implant explorer')
loft('Implant | ceramic crown',crown_profile(.50),porcelain,implant,lobes=.10)
cylinder('Implant | abutment',.19,.34,(0,0,.34),titanium,implant,bevel=.025)
cylinder('Implant | gold collar',.27,.12,(0,0,.10),gold,implant,bevel=.025)
cylinder('Implant | fixture core',.22,1.02,(0,0,-.48),titanium,implant,bevel=.035)
helix('Implant | helical thread',.255,-.97,.03,.16,titanium,implant,tube=.043)
cylinder('Implant | apical tip',.10,.18,(0,0,-1.08),titanium,implant,vertices=48,bevel=.045)

# 03 — front-open educational cross-section: enamel shell, dentin and pulp/root canal.
anatomy=collection('03 | Tooth anatomy cross section')
sector=(0,math.pi)  # open toward the camera at negative Y
outer=[(-1.15,.025,.02,0,0),(-.90,.10,.11,0,0),(-.58,.18,.17,0,0),(-.24,.25,.22,0,0),(0,.34,.29,0,0),(.10,.44,.35,0,0),(.35,.52,.41,0,0),(.72,.56,.43,0,0),(1.02,.49,.39,0,0),(1.27,.33,.29,0,0),(1.39,.09,.10,0,0)]
inner=[(-1.04,.018,.016,0,0),(-.77,.075,.079,0,0),(-.48,.14,.13,0,0),(-.15,.21,.18,0,0),(.08,.29,.23,0,0),(.27,.39,.29,0,0),(.59,.43,.33,0,0),(.89,.37,.30,0,0),(1.10,.24,.21,0,0),(1.17,.06,.06,0,0)]
canal=[(-.96,.018,.018,0,0),(-.70,.038,.04,0,0),(-.40,.058,.052,0,0),(-.08,.075,.068,0,0),(.20,.095,.075,0,0),(.46,.10,.075,0,0),(.70,.07,.06,0,0),(.88,.02,.02,0,0)]
loft('Anatomy | enamel outer shell',outer,porcelain,anatomy,sector=sector)
loft('Anatomy | dentin layer',inner,dentin,anatomy,sector=sector)
loft('Anatomy | pulp chamber and canals',canal,pulp,anatomy,segments=48,sector=sector)
loft('Anatomy | gingival reference',[(0,.52,.16,0,0),(.07,.56,.17,0,0),(.13,.49,.15,0,0)],gum,anatomy,segments=64)

# 04 — restorative comparison: two supporting crowns, a pontic and a discreet connector.
restorative=collection('04 | Crowns and bridge')
for label, x in [('Bridge | abutment crown left',-.78),('Bridge | pontic',0),('Bridge | abutment crown right',.78)]:
    loft(label,[(z,rx,ry,x,cy) for z,rx,ry,cx,cy in crown_profile()],porcelain,restorative,lobes=.13)
for label, start, end in [('Bridge | connector left',(-.57,0,.58),(-.29,0,.58)),('Bridge | connector right',(.29,0,.58),(.57,0,.58))]:
    curve=bpy.data.curves.new(label+' | ceramic connector','CURVE'); curve.dimensions='3D'; curve.bevel_depth=.105; curve.bevel_resolution=4
    spline=curve.splines.new('BEZIER'); spline.bezier_points.add(1)
    for point,co in zip(spline.bezier_points,[start,end]): point.co=co; point.handle_left_type='AUTO'; point.handle_right_type='AUTO'
    obj=bpy.data.objects.new(label,curve); restorative.objects.link(obj); obj.data.materials.append(porcelain)

# 05 — illustrative prepared cavity with a polished, tooth-colored composite restoration.
filling=collection('05 | Tooth filling')
loft('Filling | tooth crown cutaway',crown_profile(0),porcelain,filling,sector=(0,math.pi),lobes=.12)
roots(filling,'Filling | tooth',porcelain)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(0,-.345,.88))
cavity=bpy.context.object; cavity.name='Filling | prepared cavity'; move_to(cavity,filling); cavity.scale=(.205,.075,.13); cavity.data.materials.append(caries)
for face in cavity.data.polygons: face.use_smooth=True
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(0,-.398,.90))
restoration=bpy.context.object; restoration.name='Filling | composite restoration'; move_to(restoration,filling); restoration.scale=(.16,.045,.085); restoration.data.materials.append(composite)
for face in restoration.data.polygons: face.use_smooth=True

# 06 — extraction illustration: tooth roots and stainless-steel forceps as a separate object.
extraction=collection('06 | Tooth extraction education')
loft('Extraction | molar crown',crown_profile(0),porcelain,extraction,lobes=.15); roots(extraction,'Extraction | molar',porcelain)
for side in [-1,1]:
    points=[(1.10+side*.30,0,-1.05),(1.10+side*.24,0,-.63),(1.10+side*.12,0,-.20),(1.10,side*.03,.12)]
    curve=bpy.data.curves.new('Extraction | forceps arm','CURVE'); curve.dimensions='3D'; curve.bevel_depth=.055; curve.bevel_resolution=5
    spline=curve.splines.new('BEZIER'); spline.bezier_points.add(len(points)-1)
    for point,co in zip(spline.bezier_points,points): point.co=co; point.handle_left_type='AUTO'; point.handle_right_type='AUTO'
    obj=bpy.data.objects.new('Extraction | forceps arm '+str(side),curve); extraction.objects.link(obj); obj.data.materials.append(steel)

    tube(f'Extraction | forceps beak {side}', [(1.10,side*.03,.12),(1.10+side*.12,0,.24),(1.10+side*.17,0,.43),(1.10+side*.11,0,.55)],.043,steel,extraction)
hinge = cylinder('Extraction | forceps hinge',.096,.15,(1.10,0,.12),titanium,extraction,bevel=.01)
hinge.rotation_euler.x = math.pi/2

# 07 — fixed orthodontic braces with a contoured arch, brackets and continuous wire.
braces=collection('07 | Fixed orthodontic braces')
brace_arch=arch_points(10,.34,.13)
tube('Braces | gingival arch',[(x,y,.04) for x,y in brace_arch],.075,gum,braces)
wire=[]
for i,(x,y) in enumerate(brace_arch):
    width=.44 if 2<=i<=7 else .40
    arch_crown(f'Braces | enamel tooth {i+1}',braces,x,y,.06,sx=width,sy=.58,sz=.48)
    rounded_box(f'Braces | stainless bracket {i+1}',(x,y-.255,.36),(.16,.11,.17),titanium,braces,.035)
    wire.append((x,y-.34,.40))
tube('Braces | continuous archwire',wire,.027,steel,braces,3)
for i,(x,y) in enumerate(brace_arch): sphere(f'Braces | ligature {i+1}',(x,y-.326,.40),(.045,.025,.045),gold,braces,24)

# 08 — clear aligner tray with a transparent fitted shell around each upper tooth.
aligner=collection('08 | Transparent clear aligner')
align_arch=arch_points(10,.34,.13)
tube('Aligner | gingival arch reference',[(x,y,.04) for x,y in align_arch],.075,gum,aligner)
for i,(x,y) in enumerate(align_arch):
    width=.44 if 2<=i<=7 else .40
    arch_crown(f'Aligner | underlying enamel tooth {i+1}',aligner,x,y,.06,sx=width,sy=.58,sz=.48)
    arch_crown(f'Aligner | transparent fitted cap {i+1}',aligner,x,y-.052,.075,sx=width*1.075,sy=.72,sz=.50,material=clear,lobes=.10)

# 09 — complete upper and lower dentures with acrylic bases and porcelain teeth.
denture=collection('09 | Complete dentures')
for arch_name,z in [('Upper',.55),('Lower',-.90)]:
    pts=arch_points(12,.31,.13)
    tube(f'Denture | {arch_name.lower()} acrylic base',[(x,y,z) for x,y in pts],.145,gum_acrylic,denture,5)
    for i,(x,y) in enumerate(pts):
        arch_crown(f'Denture | {arch_name.lower()} tooth {i+1}',denture,x,y-.01,z+.04,sx=.39,sy=.52,sz=.34,material=porcelain,lobes=.12)

# 10 — diode laser console, handpiece, flexible cable and ceramic tip.
laser=collection('10 | Dental laser equipment')
rounded_box('Laser | rolling console shell',(0,.10,.05),(.90,.54,1.32),porcelain,laser,.10)
rounded_box('Laser | front display bezel',(0,-.185,.42),(.62,.065,.40),titanium,laser,.035)
rounded_box('Laser | dark glass screen',(0,-.226,.43),(.52,.018,.29),screen,laser,.025)
sphere('Laser | status indicator',(.31,-.24,.02),(.045,.025,.045),laser_light,laser,24)
cylinder('Laser | lift column',.16,.48,(0,.10,-.79),steel,laser,bevel=.035)
rounded_box('Laser | wheeled base',(0,.10,-1.05),(.76,.52,.18),titanium,laser,.09)
for i,x in enumerate([-.29,.29]): sphere(f'Laser | caster {i+1}',(x,.10,-1.18),(.10,.12,.10),screen,laser,24)
tube('Laser | flexible handpiece cable',[(.36,-.13,.14),(.63,-.33,-.08),(.68,-.52,.10),(.48,-.62,.32)],.045,steel,laser)
tube('Laser | angled handpiece',[(.47,-.62,.32),(.31,-.72,.50),(.12,-.78,.68)],.075,titanium,laser)
cylinder('Laser | ceramic handpiece tip',.035,.17,(.08,-.79,.75),porcelain,laser,vertices=32,bevel=.012)

# 11 — primary molar cross-section with broad crown, short roots and pulp chamber.
pediatric=collection('11 | Pediatric tooth anatomy')
p_outer=[(-.80,.04,.04,0,0),(-.65,.13,.10,0,0),(-.42,.21,.16,0,0),(-.20,.25,.21,0,0),(0,.37,.29,0,0),(.10,.47,.36,0,0),(.32,.49,.37,0,0),(.55,.41,.33,0,0),(.70,.25,.22,0,0),(.73,.06,.06,0,0)]
p_inner=[(-.68,.03,.03,0,0),(-.52,.10,.08,0,0),(-.32,.16,.13,0,0),(-.10,.20,.17,0,0),(.10,.31,.23,0,0),(.30,.34,.25,0,0),(.48,.27,.21,0,0),(.58,.06,.05,0,0)]
p_pulp=[(-.61,.025,.02,0,0),(-.42,.05,.04,0,0),(-.18,.07,.055,0,0),(.08,.10,.07,0,0),(.28,.08,.06,0,0),(.42,.02,.02,0,0)]
loft('Pediatric | enamel shell',p_outer,porcelain,pediatric,sector=(0,math.pi),lobes=.08)
loft('Pediatric | dentin layer',p_inner,dentin,pediatric,sector=(0,math.pi))
loft('Pediatric | pulp chamber',p_pulp,pulp,pediatric,segments=40,sector=(0,math.pi))
for i,(x,y) in enumerate([(-.14,0),(.14,.03)]):
    loft(f'Pediatric | primary root {i+1}',[(-.82,.025,.025,x,y),(-.66,.09,.08,x*.9,y),(-.42,.14,.12,x*.55,y),(0,.21,.18,0,0)],dentin,pediatric,segments=36)

# 12 — three ergonomic cleaning/scaling tools with polished working ends.
cleaning=collection('12 | Cleaning and scaling tools')
for i,(x,label) in enumerate([(-.98,'sickle scaler'),(0,'periodontal curette'),(.98,'ultrasonic scaler')]):
    cylinder(f'Cleaning | {label} handle',.09,1.05,(x,0,0),steel,cleaning,vertices=48,bevel=.035)
    for band in range(4): cylinder(f'Cleaning | {label} grip band {band+1}',.096,.035,(x,0,-.32+band*.19),titanium,cleaning,vertices=48,bevel=.008)
    shaft=[(x,0,.48),(x+(.08 if i!=1 else -.05),-.03,.66),(x+(.15 if i!=1 else -.16),-.06,.82)]
    tube(f'Cleaning | {label} shank',shaft,.035,steel,cleaning,3)
    tip=shaft[-1]; tube(f'Cleaning | {label} working tip',[tip,(tip[0]+.05,tip[1]-.02,tip[2]+.10),(tip[0]+.10,tip[1]-.025,tip[2]+.14)],.018,steel,cleaning,2)

tube('Cleaning | tooth segment base',[(-1.97,.1,.14),(-1.76,.06,.16),(-1.54,.04,.14)],.13,gum,cleaning)
for index, x in enumerate([-1.91,-1.61]):
    arch_crown(f'Cleaning | tooth segment {index+1}',cleaning,x,.08,.16,sx=.34,sy=.44,sz=.27)

# 13 — illustrative shade comparison and a cool-light whitening handpiece.
whitening=collection('13 | Teeth whitening visualization')
arch_crown('Whitening | warmer illustrative reference',whitening,-.72,0,0,sx=.78,sy=.90,sz=.82,material=warm_porcelain,lobes=.13)
arch_crown('Whitening | lighter illustrative reference',whitening,.72,0,0,sx=.78,sy=.90,sz=.82,material=porcelain,lobes=.13)
rounded_box('Whitening | comparison marker',(0,-.10,.72),(.035,.035,.28),gold,whitening,.01)
rounded_box('Whitening | cool-light head',(0,-.62,1.57),(.84,.22,.20),titanium,whitening,.08)
rounded_box('Whitening | light diffuser',(0,-.745,1.56),(.66,.035,.11),laser_light,whitening,.025)
tube('Whitening | articulated lamp arm',[(.40,.04,1.55),(.70,.05,1.75),(.58,-.12,1.70)],.055,steel,whitening)

# 14 — modern treatment chair with headrest, footrest, arms and examination lamp.
chair=collection('14 | Modern dental treatment chair')
cylinder('Chair | hydraulic lift',.20,.65,(0,.14,-.62),steel,chair,bevel=.04)
rounded_box('Chair | rolling pedestal',(0,.18,-1.00),(1.02,.66,.20),titanium,chair,.10)
for i,x in enumerate([-.40,.40]): sphere(f'Chair | caster {i+1}',(x,.18,-1.14),(.12,.13,.09),screen,chair,24)
rounded_box('Chair | seat cushion',(0,.08,-.12),(1.12,.78,.35),gum_acrylic,chair,.16)
back=rounded_box('Chair | reclined back cushion',(0,.30,.67),(1.02,.40,1.32),porcelain,chair,.18); back.rotation_euler[0]=-.12
rounded_box('Chair | headrest',(0,.37,1.48),(.62,.34,.48),gum_acrylic,chair,.13)
for side in [-1,1]: rounded_box(f'Chair | armrest {side}',(side*.72,-.02,.22),(.20,.74,.16),porcelain,chair,.07)
rounded_box('Chair | footrest',(0,-.45,-.58),(.82,.22,.18),steel,chair,.06)
tube('Chair | examination light support',[(.45,.18,1.22),(.82,.18,1.72),(.63,-.05,1.95),(0,-.18,1.82)],.045,steel,chair,3)
rounded_box('Chair | examination light',(0,-.28,1.76),(.60,.28,.18),porcelain,chair,.08)
for i,x in enumerate([-.16,0,.16]): sphere(f'Chair | lamp lens {i+1}',(x,-.43,1.74),(.055,.025,.045),laser_light,chair,24)

# 15 — mouth mirror, explorer and cotton pliers as a compact examination kit.
instruments=collection('15 | Dental examination instruments')
for i,(x,label) in enumerate([(-.95,'mouth mirror'),(0,'dental explorer'),(.95,'cotton pliers')]):
    cylinder(f'Exam | {label} handle',.082,1.05,(x,0,0),steel,instruments,vertices=48,bevel=.032)
    for band in range(4): cylinder(f'Exam | {label} grip ring {band+1}',.089,.032,(x,0,-.30+band*.18),titanium,instruments,vertices=48,bevel=.006)
    if i==0:
        cylinder('Exam | round mirror rim',.17,.045,(x,-.03,.68),titanium,instruments,vertices=48,bevel=.012)
        sphere('Exam | reflective mirror surface',(x,-.06,.70),(.135,.025,.135),porcelain,instruments,32)
    elif i==1:
        tube('Exam | curved explorer tip',[(x,0,.48),(x+.06,-.03,.68),(x+.16,-.05,.82),(x+.26,-.06,.86)],.024,steel,instruments,2)
    else:
        tube('Exam | pincette right leg',[(x-.10,0,.48),(x-.06,-.02,.72),(x+.02,-.04,.84)],.025,steel,instruments,2)
        tube('Exam | pincette left leg',[(x+.10,0,.48),(x+.06,-.02,.72),(x-.02,-.04,.84)],.025,steel,instruments,2)

# Studio lighting and camera for consistent transparent fallback renders.
world=bpy.data.worlds.new('Smilix studio world') if not bpy.data.worlds else bpy.data.worlds[0]
scene.world=world; world.use_nodes=True
background=next(n for n in world.node_tree.nodes if n.type=='BACKGROUND'); background.inputs['Color'].default_value=(.025,.07,.09,1); background.inputs['Strength'].default_value=.35
def area(name, loc, power, size, color):
    bpy.ops.object.light_add(type='AREA', location=loc); o=bpy.context.object; o.name=name; o.data.energy=power; o.data.shape='DISK'; o.data.size=size; o.data.color=color; return o
area('Key | softbox', (3,-4,5), 650, 4.2, (0.78,0.94,1.0))
area('Fill | teal rim', (-3,1,2), 850, 3.0, (0.20,0.85,0.82))
area('Top | warm ceramic', (0,2,4), 500, 2.5, (1.0,0.78,0.55))
bpy.ops.object.camera_add(location=(3.2,-7.5,2.8)); camera=bpy.context.object; camera.name='Product camera'; camera.data.type='ORTHO'; camera.data.ortho_scale=4.3
direction=Vector((0,0,.05))-camera.location; camera.rotation_euler=direction.to_track_quat('-Z','Y').to_euler(); scene.camera=camera

def export_collection(col, basename):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in col.objects:
        if obj.type in {'MESH','CURVE','SURFACE','META','FONT'}:
            obj.select_set(True)
    bpy.context.view_layer.objects.active=next(obj for obj in col.objects if obj.select_get())
    path=os.path.join(ASSET_DIR,basename+'.glb')
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_animations=True,export_materials='EXPORT')
    return path

asset_sets=[(hero,'hero-tooth'),(implant,'dental-implant'),(anatomy,'tooth-anatomy'),(restorative,'crowns-bridges'),(filling,'tooth-filling'),(extraction,'tooth-extraction'),(braces,'dental-braces'),(aligner,'clear-aligner'),(denture,'complete-denture'),(laser,'laser-equipment'),(pediatric,'pediatric-anatomy'),(cleaning,'scaling-instruments'),(whitening,'teeth-whitening'),(chair,'dental-chair'),(instruments,'exam-instruments')]
selected = set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
for col, name in asset_sets:
    if not selected or name in selected:
        export_collection(col,name)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ASSET_DIR,'smilix-dental-models.blend'), compress=True)

# Keep full builds reproducible with the same framing as selective fallback renders.
if not selected:
    runpy.run_path(os.path.join(ROOT, 'scripts', 'render_dental_asset_fallbacks.py'))
