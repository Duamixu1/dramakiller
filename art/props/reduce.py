"""Blender 5.2. Convert textured Tripo props into local source meshes for export.mjs."""
import bpy, sys
from pathlib import Path

base=Path(__file__).resolve().parent
budgets={'boat':11500,'cradle':16500,'shawl':12500}
name=sys.argv[-1]
limit=budgets[name]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/(name+'.glb')))
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
if len(meshes)!=1:
    raise ValueError('Expected a single textured prop')
o=meshes[0]
bpy.context.view_layer.objects.active=o
o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
n=sum(len(f.vertices)-2 for f in o.data.polygons)
if n>limit:
    dec=o.modifiers.new(name='Mobile',type='DECIMATE')
    dec.ratio=limit/n
    dec.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=dec.name)
for img in bpy.data.images:
    if img.source=='FILE' and max(img.size)>1024:
        img.scale(1024,1024)
        img.pack()
o.name=name
print('Reduced',name,n,len(o.data.polygons),list(o.dimensions),flush=True)
bpy.ops.export_scene.gltf(filepath=str(base/(name+'-mobile.glb')),export_format='GLB',
    export_apply=True,export_image_format='JPEG',export_jpeg_quality=93,export_animations=False)
