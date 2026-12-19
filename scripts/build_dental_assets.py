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
clear.diffuse_color=(.48,.86,.86,.48)
clear.surface_render_method='BLENDED'
next(node for node in clear.node_tree.nodes if node.type=='BSDF_PRINCIPLED').inputs['Alpha'].default_value=.48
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

def cylinder(name, radius, depth, location, material, col, vertices=64, bevel=0.035):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj=bpy.context.object; obj.name=name; move_to(obj,col)
    obj.data.materials.append(material)
    for face in obj.data.polygons: face.use_smooth=True
    if bevel:
        mod=obj.modifiers.new('Micro bevels','BEVEL'); mod.width=bevel; mod.segments=3
        obj.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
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

import bmesh

def section(obj, normal, offset):
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
        plane_co=Vector(normal)*offset,plane_no=normal,dist=.00001,clear_inner=True)
    cut=bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
    for f in cut['faces']: f.smooth=False
    bmesh.ops.triangulate(bm,faces=list(cut['faces']))
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()

def molar(col,name,scale=1,location=(0,0,0),crown=False):
    obj=bpy.data.objects.new(name,hero.objects[0].data.copy())
    col.objects.link(obj)
    obj.scale=(scale,)*3
    obj.location=location
    if crown: section(obj,(0,0,1),.015)
    return obj

# 02 ? The crown sits above a tapered abutment and threaded fixture.
implant=collection('02 | Dental implant explorer')
molar(implant,'Implant | ceramic crown',.71,(0,0,.55),True)
loft('Implant | abutment',[(.12,.28,.28,0,0),(.21,.32,.32,0,0),(.25,.25,.25,0,0),
    (.54,.19,.19,0,0),(.63,.18,.18,0,0)],titanium,implant)
cylinder('Implant | gold collar',.29,.048,(0,0,.13),gold,implant,bevel=.012)
cylinder('Implant | polished neck',.26,.17,(0,0,.032),steel,implant,bevel=.016)
for i in range(4):
    cylinder('Implant | cervical microthread',.27,.016,(0,0,.07-i*.034),titanium,implant,bevel=.005)
loft('Implant | fixture core',[(-1.21,.105,.105,0,0),(-1.12,.155,.155,0,0),
    (-.83,.19,.19,0,0),(-.05,.22,.22,0,0)],titanium,implant)
sphere('Implant | apical tip',(0,0,-1.19),(.123,.123,.075),titanium,implant)
# Triangular thread flanks with a narrow rounded crest.
verts,faces=[],[]
for i in range(577):
    t=i/576
    angle=math.tau*9*t
    r=.155+.065*t**.54
    for dr,dz in [(-.025,-.053),(.066,-.007),(.067,.004),(-.025,.046)]:
        verts.append(((r+dr)*math.cos(angle),(r+dr)*math.sin(angle),-1.14+1.04*t+dz))
    if i:
        for j in range(3):
            k=4*i+j
            faces.append((k-4,k,k+1,k-3))
mesh=bpy.data.meshes.new('Tapered screw')
mesh.from_pydata(verts,[],faces)
mesh.materials.append(titanium)
implant.objects.link(bpy.data.objects.new('Implant | helical thread',mesh))
for f in mesh.polygons: f.use_smooth=True

# 03 / 11 ? section actual molar geometry through the roots and pulp chamber.
def cutaway(col,label,primary=False):
    for layer,material in [('enamel shell',porcelain),('dentin layer',dentin)]:
        obj=molar(col,label+' | '+layer)
        obj.data.materials[0]=material
        section(obj,(0,1,0),.0)
        for vertex in obj.data.vertices:
            p=vertex.co
            t=max(0,-p.z/1.5)
            if layer=='dentin layer':
                p.x*=1-(.105 if primary else .16)*max(0,min(1,(p.z+.18)*3))
                p.z*=.84 if p.z>0 else .99
                p.y=p.y*.72-.009
            if primary:
                p.x*=1+.32*t
                p.z*=.72 if p.z>0 else .94
        obj.data.update()
    w=.36 if primary else .29
    sphere(label+' | pulp chamber',(0,-.019,.25),(w+.07,.056,.225),pulp,col)
    for side in (-1,1):
        tip=1.24 if side<0 else 1.13
        # A continuous taper through the chamber avoids disconnected cut ends.
        path=[(side*(.9 if primary else .65)+.05,-.021,-tip*(.72 if primary else 1)),
              (side*(.56 if primary else .51),-.026,-.54),
              (side*.345,-.026,-.045),(side*.245,-.022,.254),
              (side*.33,-.023,.415),(side*.46,-.02,.56 if primary else .66)]
        canal=tube(label+' | root canal and horn '+str(side),path,.075,pulp,col)
        for point,radius in zip(canal.data.splines[0].bezier_points,[.09,.52,.84,1.36,.95,.035]):
            point.radius=radius
anatomy=collection('03 | Tooth anatomy cross section')
cutaway(anatomy,'Anatomy')

# 04 ? three connected, individually rotated posterior crowns.
restorative=collection('04 | Crowns and bridge')
for label,x,s in [('abutment crown left',-1.13,.55),('pontic',0,.62),('abutment crown right',1.22,.66)]:
    obj=molar(restorative,'Bridge | '+label,s,(x,.14*x*x,0),True)
    obj.rotation_euler.z=.2*x
for x in [-.55,.59]:
    sphere('Bridge | connector',(x,.08,.34),(.26,.27,.205),porcelain,restorative)

# 05 ? inlay follows the occlusal fissures.
filling=collection('05 | Tooth filling')
tooth=molar(filling,'Filling | tooth crown and roots')
# Sample the cusp surface along a smooth lobed boundary.
verts,faces=[],[]
for row in range(1,17):
    r=row/16
    for k in range(80):
        a=k*math.tau/80
        x=.58*r*math.cos(a)*(1+.20*math.cos(4*a))
        y=.35*r*math.sin(a)*(1+.34*math.cos(4*a))-.038*math.sin(8*x)
        hit,pt,_,_=tooth.ray_cast(Vector((x,y,2)),Vector((0,0,-1)))
        assert hit
        verts.append((x,y,pt.z+.003+.035*(1-r*r)))
        if row>1:
            i=len(verts)-1
            j=i+1 if k<79 else i-79
            faces.append((i-80,i,j,j-80))
faces.append(tuple(range(80)))
inlay=bpy.data.meshes.new('Contoured composite')
inlay.from_pydata(verts,[],faces)
inlay.materials.append(composite)
for face in inlay.polygons: face.use_smooth=True
filling.objects.link(bpy.data.objects.new('Filling | composite restoration',inlay))

# 06 ? extraction forceps with textured grips.
extraction=collection('06 | Tooth extraction education')
molar(extraction,'Extraction | molar crown and roots',.82,(-.38,0,0))
for side in [-1,1]:
    points=[(1.10+side*.30,0,-1.05),(1.10+side*.24,0,-.63),(1.10+side*.12,0,-.20),(1.10,side*.03,.12)]
    curve=bpy.data.curves.new('Extraction | forceps arm','CURVE'); curve.dimensions='3D'; curve.bevel_depth=.055; curve.bevel_resolution=5
    spline=curve.splines.new('BEZIER'); spline.bezier_points.add(len(points)-1)
    for point,co in zip(spline.bezier_points,points): point.co=co; point.handle_left_type='AUTO'; point.handle_right_type='AUTO'
    obj=bpy.data.objects.new('Extraction | forceps arm '+str(side),curve); extraction.objects.link(obj); obj.data.materials.append(steel)

    for band in range(10):
        h=-.98+band*.032
        cylinder('Extraction | grip ridge',.062,.014,(1.10+side*(.30-(h+1.05)*.14),0,h),titanium,extraction,vertices=24,bevel=.004)
    tube(f'Extraction | forceps beak {side}', [(1.10,side*.03,.12),(1.10+side*.12,0,.24),(1.10+side*.17,0,.43),(1.10+side*.11,0,.55)],.043,steel,extraction)
hinge = cylinder('Extraction | forceps hinge',.096,.15,(1.10,0,.12),titanium,extraction,bevel=.01)
hinge.rotation_euler.x = math.pi/2

# 07?09 / 13 ? follow the curve of the jaw, orienting each facial surface outwards.
def dental_arch(col,label,z=0,upper=False):
    arch=[]
    for side in [-1,1]:
        angle=0
        for i,width in enumerate([.49,.403,.422,.41,.425,.55]):
            a=side*(angle+width/2)/1.45
            angle+=width
            arch.append((a,i,width))
    arch.sort()
    def pos(a,r,h):
        return (r*math.sin(a),1.45-r*math.cos(a),z+(-h if upper else h))
    align=label=='Aligner'
    if not align:
        tube(label+' | gingival base',[pos(a,1.45,-.147) for a,i,w in arch],.31,
            gum_acrylic if label=='Denture' else gum,col,5)
    wire=[]
    for n,(a,i,width) in enumerate(arch):
        height=[.66,.57,.65,.55,.52,.49][i]
        depth=[.175,.17,.205,.23,.24,.255][i]
        shade=warm_porcelain if label=='Whitening' and a<0 else porcelain
        if not align:
            papilla=sphere(label+' | gingival margin',pos(a,1.45,-.10),(width*.63,.323,.235),gum_acrylic if label=='Denture' else gum,col,24)
            papilla.rotation_euler.z=a
        for cover in ([False,True] if align else [False]):
            name=label+(' | transparent fitted cap ' if cover else ' | enamel tooth ')+str(n+1)
            w=width*(.54 if cover else .505)
            d=depth+(.039 if cover else 0)
            if i>=3:
                obj=molar(col,name,1,pos(a,1.48,0),True)
                obj.scale=(w,d/.8,height*.84)
                # Reduce posterior meshes for the full-arch assets.
                obj.modifiers.new('Arch detail','DECIMATE').ratio=.22
            else:
                rings=[(-.15,.5,.5),(0,.77,.91),(.18,.88,.99),(.44,.965,1),(.7,1,.82),(.89,.99,.57),(.965,.94,.35),(1,.78,.16),(1.007,.03,.01)]
                obj=loft(name,[(h*height,w*rx,d*ry,0,-d*.64*h*h) for h,rx,ry in rings],shade,col,segments=40)
                for v in obj.data.vertices:
                    p=v.co
                    h=max(0,p.z/height)
                    p.x*=1+.32*(1-abs(p.x)/w)
                    if i==2: p.z-=.112*(p.x/w)**2*h*h
                    else: p.z-=.018*(p.x/w)**4*h
                obj.location=pos(a,1.48,0)
            obj.rotation_euler=(math.pi if upper else 0,0,a)
            if upper:
                for v in obj.data.vertices: v.co.y*=-1
                obj.data.flip_normals()
            obj.data.materials[0]=clear if cover else shade
            if cover:
                obj.scale.z*=1.055
        if label=='Braces':
            center=1.48+depth+.012
            def bracket(part,rad,h,offset,size):
                x,y,zz=pos(a,rad,h)
                block=rounded_box('Braces | '+part,(x+offset*math.cos(a),y+offset*math.sin(a),zz),size,steel,col,.012)
                block.rotation_euler.z=a
            bracket('bonding pad',center,.34,0,(.229,.045,.215))
            for u in [-.054,.054]:
                for h in [.284,.396]:
                    bracket('bracket wing',center+.051,h,u,(.081,.089,.073))
            wire.append(pos(a,center+.068,.34))
    if wire: tube('Braces | continuous archwire',wire,.018,steel,col,3)
    if align:
        for r in [1.68,1.275]:
            tube('Aligner | polymer rim',[pos(a,r,.022) for a,i,w in arch],.021,clear,col,3)

braces=collection('07 | Fixed orthodontic braces')
dental_arch(braces,'Braces')
aligner=collection('08 | Transparent clear aligner')
dental_arch(aligner,'Aligner')
denture=collection('09 | Complete dentures')
dental_arch(denture,'Denture',.78,True)
dental_arch(denture,'Denture',-.78)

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
cutaway(pediatric,'Pediatric',True)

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
    molar(cleaning,f'Cleaning | tooth segment {index+1}',.17,(x,.08,.19),True)

# 13 — illustrative shade comparison across a single dental arch.
whitening=collection('13 | Teeth whitening visualization')
dental_arch(whitening,'Whitening')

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
