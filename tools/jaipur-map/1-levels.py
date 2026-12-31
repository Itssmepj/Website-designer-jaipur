"""OpenStreetMap has outlines but almost no heights for the old city. Give each building an ESTIMATED
number of storeys from its size, so Blosm can raise it. Real tags are kept.  python 1-levels.py"""
import math, xml.etree.ElementTree as E
t = E.parse('jaipur.osm'); r = t.getroot()
N = {n.get('id'): (float(n.get('lon')) * 99260, float(n.get('lat')) * 110850) for n in r.iter('node')}
known = {'Jama Masjid': 5, 'Chandra Mahal': 7, 'purohit ji ka katla': 3, 'Sari market': 3}
done = 0
for w in list(r.iter('way')) + list(r.iter('relation')):
    tags = {x.get('k'): x.get('v') for x in w.iter('tag')}
    if 'building' not in tags or 'height' in tags or 'building:levels' in tags: continue
    p = [N[x.get('ref')] for x in w.iter('nd') if x.get('ref') in N]
    a = abs(sum(p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1] for i in range(len(p) - 1))) / 2 if len(p) > 2 else 900
    n = known.get(tags.get('name')) or (2 if a < 60 or a > 1300 else 3) + (int(w.get('id')) // 7 % 3 == 0)
    E.SubElement(w, 'tag', k='building:levels', v=str(n)); done += 1
t.write('jaipur-levels.osm', encoding='utf-8', xml_declaration=True); print('estimated', done)
