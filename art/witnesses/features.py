# /// script
# requires-python = ">=3.12"
# dependencies = ["trimesh==5.2.5", "numpy", "scipy", "pillow"]
# ///
"""Rebuild the local eye, brow and mouth parts without touching any head or costume."""
import numpy as np
from pathlib import Path
import trimesh as tm
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
out=Path(__file__).resolve().parent/'fitted'
out.mkdir(exist_ok=True)
def material(rgb,grain=.82,glow=0):
    return PBRMaterial(baseColorFactor=[*rgb,255],roughnessFactor=grain,metallicFactor=.32,
                       emissiveFactor=(np.array(rgb)/255)**2*glow)

def bead(radii,rgb,shift=(0,0,0),glow=0):
    m=tm.creation.icosphere(subdivisions=2,radius=1)
    m.apply_scale(radii)
    m.apply_translation(shift)
    m.visual=TextureVisuals(material=material(rgb,.78,glow))
    return m

def relief(width, profile, depth, color, glow=0, segments=16):
    """Chisel between a pair of contour lines in the local cheek plane."""
    vertices, faces=[],[]
    for i in range(segments+1):
        t=2*i/segments-1
        top,bottom,z=profile(t)
        assert top>bottom
        for y,h in [(top,z),(bottom,z),(bottom,z-depth),(top,z-depth)]:
            vertices.append((width*t,y,h))
        if i:
            for j in range(4):
                a,b=4*(i-1)+j,4*(i-1)+(j+1)%4
                faces.extend([[a,b,b+4],[a,b+4,a+4]])
    last=segments*4
    faces.extend([[0,2,1],[0,3,2],[last,last+1,last+2],[last,last+2,last+3]])
    m=tm.Trimesh(vertices=vertices,faces=faces)
    assert m.is_watertight and m.is_winding_consistent and m.volume>0
    m.visual=TextureVisuals(material=material(color,.98,glow))
    return m

# One ink stroke for each brow. The arch stays visible in silhouette.
def ink(t):
    y=.011*(1-t*t)
    return y+.004*(1-t*t)+.0008,y-.005,.003*(1-t*t)

# The ferryman's warm white is a half-moon cut straight across the top.
# A sliver of painted green timber sits along its upper edge.
def sclera(t):
    return .008,.006-.060*(1-t*t)**.75,-.012*t*t
def lid(t):
    return .025-.009*t*t,-.005+.001*t*t,-.012*t*t

relief(.066,ink,.009,[30,27,20],segments=7).export(out/'brows2.glb',include_normals=True)
relief(.114,lid,.017,[71,91,67],.11,segments=6).export(out/'brows3.glb',include_normals=True)
relief(.098,sclera,.019,[231,198,143],.2).export(out/'white3.glb',include_normals=True)
for i in (2,3):
    sailor=i==3
    pupil=bead((.024,.036,.012) if not sailor else (.026,.024,.011),[14,22,19])
    pupil.export(out/f'eyes{i}.glb',include_normals=True)
    def lip(t):
        top=(.009 if not sailor else .006)*(1-t*t)
        return top,top-.043*(1-t*t)**.62-.001,-.005*t*t
    relief(.115 if sailor else .055,lip,.082 if sailor else .038,
           [206,168,115] if sailor else [45,28,19],.22).export(out/f'mouth{i}.glb',include_normals=True)
