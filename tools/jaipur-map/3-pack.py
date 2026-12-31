"""Run in Blender after 2-import.py: keeps what lies inside the circle, works out soft contact shading and
writes public/scenes/jaipur-map.bin.  blender --background jaipur.blend --python 3-pack.py"""
import bpy, math, os, struct, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
here = os.path.dirname(os.path.abspath(__file__)); LAT, LON, R = 26.92335, 75.82683, 256
sc = bpy.context.scene; mid = Vector(((LON - sc['lon']) * 99260, (LAT - sc['lat']) * 110850, 0)); random.seed(4)
dg = bpy.context.evaluated_depsgraph_get()
def tris(o):
    e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles(); w = o.matrix_world
    out = [[w @ m.vertices[i].co - mid for i in t.vertices] for t in m.loop_triangles]; e.to_mesh_clear(); return out
builds, roads, green = [], [], []; count = 0
for o in bpy.data.objects:
    if o.type not in ('MESH', 'CURVE') or not o.data: continue
    if o.name.startswith('profile_') or o.name.startswith('way_profile'): continue
    ts = tris(o)
    if not ts: continue
    n = o.users_collection[0].name.split('osm_')[-1] if o.users_collection else ''; top = max(p.z for t in ts for p in t)
    if n.startswith(('roads', 'paths', 'areas')): roads += [(t, 1 if n in ('roads_primary', 'roads_secondary', 'roads_tertiary') else 0) for t in ts if all(p.xy.length < R for p in t)]
    elif n == 'vegetation': green += [(t, 0) for t in ts if all(p.xy.length < R for p in t)]
    elif n == 'buildings' and all(p.xy.length < R for t in ts for p in t): hue = random.randrange(4); count += 1; builds += [(t, hue) for t in ts]
v = [p for t, _ in builds for p in t]; g = len(v); v += [Vector((-400, -400, 0)), Vector((400, -400, 0)), Vector((400, 400, 0)), Vector((-400, 400, 0))]
bvh = BVHTree.FromPolygons(v, [(i, i + 1, i + 2) for i in range(0, g, 3)] + [(g, g + 1, g + 2, g + 3)])
def sky(p, n):  # share of the sky this corner can see
    a = n.orthogonal().normalized(); b = n.cross(a); hit = 0; K = 64
    for i in range(K):
        r = math.sqrt((i + .5) / K); f = i * 2.399963; d = a * (r * math.cos(f)) + b * (r * math.sin(f)) + n * math.sqrt(1 - r * r); hit += bvh.ray_cast(p + n * .05, d, 28)[0] is not None
    return 1 - hit / K
def pack(rows, shade):
    out = bytearray(struct.pack('<I', len(rows) * 3))
    P, C = bytearray(), bytearray()
    for t, tone in rows:
        n = (t[1] - t[0]).cross(t[2] - t[0]); c = (t[0] + t[1] + t[2]) / 3
        if n.length < 1e-9: n = Vector((0, 0, 1))
        n.normalize(); flat = n.z > .7
        for p in t: P += struct.pack('<3h', *(round(x * 100) for x in (p.x, p.z, -p.y))); C += bytes((round(255 * (sky(p.lerp(c, .06), n) if shade else 1)), tone + (4 if flat else 0)))
    return bytes(out) + bytes(P) + bytes(C)
data = pack(builds, True) + pack(roads, False) + pack(green, False)
open(os.path.join(here, '../../public/scenes/jaipur-map.bin'), 'wb').write(data); print('PACKED', count, 'buildings', len(builds), 'triangles', len(roads), 'road', len(green), 'green', len(data) // 1024, 'KB')
