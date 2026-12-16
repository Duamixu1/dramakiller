# /// script
# requires-python = ">=3.12"
# dependencies = ["trimesh==5.2.5", "numpy", "scipy", "pillow"]
# ///
"""Rebuild the fitted PICO head and local controls with uv run carve.py."""
from pathlib import Path
import json
import struct
import numpy as np
import trimesh as tm
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals

here = Path(__file__).resolve().parent
out = here.parents[1] / 'moss-spatial/app/src/main/assets'
model = tm.load(here/'huai-study.glb', force='mesh', process=False)
assert len(model.faces) == 35999, 'The fitted planes are specific to the approved study.'
v = model.vertices.copy()
x, y, z = v.T.copy()
uv = model.visual.uv.copy()
normals = model.vertex_normals.copy()
faces = model.faces.copy()
mat = model.visual.material
mat.emissiveTexture = mat.baseColorTexture
mat.emissiveFactor = [.31,.25,.18]
# Each removable relief has a different tangent plane. Avoid the glasses,
# nose and hair even if they overlap the feature when viewed from the front.
def plane(x, y, origin, slope):
    return origin[2]+(x-origin[0])*slope[0]+(y-origin[1])*slope[1]

def resurface(origin, slope, radius, depth, tilt=0):
    global v, uv, normals
    h = plane(x,y,origin,slope)
    dx,dy = x-origin[0], y-origin[1]
    d = np.hypot(dx/radius[0],(dy-tilt*dx)/radius[1])
    sel = (d<1)&(z>h-.017)&(z<h+depth)
    assert sel.sum()>20
    # Fade to the untouched chisel planes at the perimeter. Preserve UVs
    # outside the recess, including the crow's feet next to the lenses.
    w = np.clip((1-d)*5,0,1)*sel
    v[:len(x),2] += (h-z)*w*.985
    n = np.array([-slope[0],-slope[1],1.])
    normals[:len(x)] += (n/np.linalg.norm(n)-normals[:len(x)])*w[:,None]
    # Reuse a clean chip of the original wood via a second UV island.
    # Split its rim vertices so no triangle interpolates across the atlas.
    patch = (d<.92)&sel
    ids = np.where(np.isin(faces,np.where(patch)[0]).any(axis=1))[0]
    corner, inv = np.unique(faces[ids].flatten(),return_inverse=True)
    base = np.array([3149,4096-3743])/4096
    faces[ids] = len(v)+inv.reshape(-1,3)
    v = np.vstack([v,v[corner]])
    normals = np.vstack([normals,normals[corner]])
    local=(v[corner,:2]-origin[:2])/radius
    local[:,1]-=tilt*local[:,0]*radius[0]/radius[1]
    uv = np.vstack([uv,base+.012*local/np.maximum(1,np.linalg.norm(local,axis=1)[:,None])])

resurface((-.219,.109,.332),(.14,-.23),(.052,.053),.046)
resurface((.118,.113,.307),(-.32,-.22),(.055,.051),.044)
resurface((-.152,.278,.297),(.14,-.26),(.105,.043),.073,-.095)
resurface((.105,.265,.273),(-.27,-.26),(.101,.038),.054,-.4)
resurface((.054,-.185,.356),(-.28,-.06),(.113,.047),.047,.18)
resurface((.131,-.142,.332),(-.28,-.06),(.053,.053),.042,1.1)
# Compact before assigning authored normals. Recomputing normals on the
# compressed relief would bring the shadow of the old smile back.
used, indices = np.unique(faces.flatten(),return_inverse=True)
mesh = tm.Trimesh(v[used],indices.reshape(-1,3),
    visual=TextureVisuals(uv=uv[used],material=mat),process=False)
mesh.vertex_normals=tm.unitize(normals[used])
def preserve_atlas(buffers, tree):
    # Reuse the study's compressed texture bytes for both material slots.
    raw = (here/'huai-study.glb').read_bytes()
    length = struct.unpack_from('<I',raw,12)[0]
    src = json.loads(raw[20:20+length])
    view = src['bufferViews'][src['images'][0]['bufferView']]
    start = 28+length+view.get('byteOffset',0)
    atlas = raw[start:start+view['byteLength']]
    assert atlas.startswith(b'\xff\xd8')
    key = list(buffers)[tree['images'][0]['bufferView']]
    buffers[key] = atlas+bytes(-len(atlas)%4)
    tree['images'] = [dict(tree['images'][0],mimeType='image/jpeg')]
    tree['textures'] = tree['textures'][:1]
    tree['materials'][0]['emissiveTexture']['index'] = 0

mesh.export(out/'head1.glb',include_normals=True,buffer_postprocessor=preserve_atlas)

def part(name, geometry, rgb):
    material = PBRMaterial(baseColorFactor=[*rgb,255],roughnessFactor=.78,metallicFactor=.44)
    geometry.visual = TextureVisuals(material=material)
    geometry.export(out/(name+'.glb'), include_normals=True)

# Faceted local carvings. Rotation and scaling are applied in a tangent
# frame in HuaiFace.kt, so even a shut eye lies flush with the cheek.
eye = tm.creation.icosphere(subdivisions=2,radius=1.)
eye.apply_scale([.031,.036,.021])
part('eyes1',eye,[43,31,26])
def cut(points):
    return tm.convex.convex_hull(np.array(points,dtype=float))
brow = cut([(-.082,.001,0),(-.048,.019,.001),(.037,.019,.002),(.085,-.003,0),
            (.045,-.017,.002),(-.037,-.013,0),(-.032,.004,.018),(.034,.004,.021),
            (0,0,-.013)])
part('brows1',brow,[101,83,69])
# Two continuous, centered cuts follow the ridge below the nose. The narrow
# line holds the corners together; only the inset below it opens on a vowel.
def lip(opening):
    verts, tris = [], []
    for i in range(17):
        t = (i-8)/8
        dx = (.068 if opening else .083)*t
        z = min(.16*dx+.006,-.28*dx)
        arc = (1-t*t)**.65
        top = -.001 if opening else .007+.006*t*t
        bottom = top-(.061 if opening else .015)*arc-.001
        for y0,z0 in [(top,z),(bottom,z),(bottom,z-.012),(top,z-.012)]:
            verts.append([dx,y0,z0])
        if i:
            for j in range(4):
                a,b=4*(i-1)+j,4*(i-1)+(j+1)%4
                tris.extend([[a,b,b+4],[a,b+4,a+4]])
    tris.extend([[0,2,1],[0,3,2],[64,65,66],[64,66,67]])
    g=tm.Trimesh(vertices=verts,faces=tris)
    assert g.is_watertight and g.is_winding_consistent and g.volume>0
    return g
part('mouth1',lip(True),[53,28,22])
part('lip1',lip(False),[65,40,26])
