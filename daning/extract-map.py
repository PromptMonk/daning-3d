"""Rebuild the offline geometry with python daning/extract-map.py AREA.osm.
Source: https://api.openstreetmap.org/api/0.6/map?bbox=121.433,31.268,121.457,31.284
Only geometry is retained. No contributor metadata is included in the viewer.
"""
from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET

root = ET.parse(sys.argv[1]).getroot()
nodes = {n.get('id'): [round((31.280 - float(n.get('lat'))) * 110900),
                       round((121.447 - float(n.get('lon'))) * 95220)]
         for n in root.findall('node')}
ways = {int(w.get('id')): [nodes[n.get('ref')] for n in w.findall('nd')]
        for w in root.findall('way')}

def outline(i):
    pts = ways[i]
    return pts[:-1] if pts[0] == pts[-1] else pts

features = {
    'park': outline(51051542), 'water': outline(421438125),
    'sand': outline(1366632196), 'mall': outline(1358321427),
    'circus': outline(133725913), 'conference': outline(1366632203),
    'isles': [outline(i) for i in [421438145,421438143,421438141,421438142,421438139,421438146]],
    'paths': [ways[i] for i in [683730981,1288994141,421438134,839229570,421438148,
                                1366635874,1366635875,1366635876,1366635877,1366635878,
                                1366632198,1366632199,1366632200,1366632202,1366632204,
                                1366632205,1288994140,421438153]],
    'bridges': [ways[i] for i in [839229565,839229567,839229569]],
    'buildings': [outline(i) for i in range(864290097,864290191)
                  if i in ways and ways[i][0] == ways[i][-1]],
    'blocks': [outline(i) for i in [220099214,989266619,51051546,1431885071,1431885072,
                                    1431885073,1433338390,1433338394,1433350398,1433350399]],
    'metro': [nodes[n.get('id')] for n in root.findall('node')
              if n.find("tag[@v='subway_entrance']") is not None
              and -250 < nodes[n.get('id')][0] < 0 and -160 < nodes[n.get('id')][1] < 20],
}
header = """// © OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright
// Rounded [south, west] metres from 31.280 N, 121.447 E. See extract-map.py.
const geography={
"""
lines = [' '+name+':'+json.dumps(pts,separators=(',',':')) for name,pts in features.items()]
Path(__file__).with_name('geography.js').write_bytes((header+',\n'.join(lines)+'\n}\n').encode('utf8'))
