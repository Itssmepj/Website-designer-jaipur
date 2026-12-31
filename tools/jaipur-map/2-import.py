"""Run in Blender with the Blosm add-on enabled: imports the map, shades it with Cycles and packs it for the site.
blender --background --python 2-import.py"""
import bpy, math, os, struct, sys, bmesh
from mathutils import Vector
import addon_utils; addon_utils.enable('bl_ext.user_default.blosm', default_set=True)
here = os.path.dirname(os.path.abspath(__file__)); LAT, LON, R = 26.92335, 75.82683, 256
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
s = bpy.context.scene.blosm
s.dataType = 'osm'; s.osmSource = 'file'; s.osmFilepath = os.path.join(here, 'jaipur-levels.osm'); s.mode = '3Dsimple'; s.singleObject = False
s.minLat, s.maxLat, s.minLon, s.maxLon = LAT - .004, LAT + .004, LON - .0045, LON + .0045
s.coordinatesAsFilter = False; s.levelHeight = 3.4; s.defaultRoofShape = 'flat'; s.progressiveImport = False
for p in bpy.context.preferences.addons.keys():
    if 'blosm' in p: bpy.context.preferences.addons[p].preferences.dataDir = os.environ['BLOSM_DATA']
print('IMPORT', bpy.ops.blosm.import_data())
lat0, lon0 = bpy.context.scene['lat'], bpy.context.scene['lon']; print('origin', lat0, lon0)
kinds = {}
for o in bpy.data.objects: kinds.setdefault((o.type, o.users_collection[0].name if o.users_collection else ''), []).append(o.name)
for k, v in kinds.items(): print(k, len(v), v[:6])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.environ['BLOSM_DATA'], 'jaipur.blend'))
