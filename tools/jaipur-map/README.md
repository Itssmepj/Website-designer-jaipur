# Jaipur map (step 3 of "How it works")

Real streets and building outlines round Badi Chaupar. Map data (c) OpenStreetMap contributors (ODbL): keep the credit under the picture.
Almost no heights are mapped there, so `1-levels.py` estimates storeys. Hawa Mahal, the trees and the bakery are ours; the map has Hawa Mahal only as a point.

Needs Blender (D:/Tools/blender-5.3.1-windows-x64) with the Blosm add-on (in D:/Tools/blender-user). In Git Bash, from this folder:

    export BLENDER_USER_RESOURCES=D:/Tools/blender-user BLOSM_DATA=D:/Tools/blosm-data
    python 1-levels.py
    blender --background --python 2-import.py
    blender --background D:/Tools/blosm-data/jaipur.blend --python 3-pack.py

The last step writes `public/scenes/jaipur-map.bin`, which `src/lib/citymap.ts` reads. The site itself does not need Blender.
