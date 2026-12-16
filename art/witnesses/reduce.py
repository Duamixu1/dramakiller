import bpy, os, sys
path=sys.argv[sys.argv.index('--')+1]
name=sys.argv[-1]
os.chdir(path)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(path,name+'.glb'))
meshes=[obj for obj in bpy.context.scene.objects if obj.type=='MESH']
print('Original',len(meshes),[(obj.name, len(obj.data.polygons),list(obj.dimensions)) for obj in meshes[:5]],flush=True)
for m in meshes:
    n=sum(len(face.vertices)-2 for face in m.data.polygons)
    if n>28000:
        mod=m.modifiers.new(name='Preview',type='DECIMATE')
        mod.ratio=28000/n
        mod.use_collapse_triangulate=True
bpy.ops.export_scene.gltf(filepath=os.path.join(path,name+'-base.glb'),export_format='GLB',export_apply=True,export_image_format='AUTO',export_animations=False)
