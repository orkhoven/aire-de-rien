import json, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
url='https://radiofrance-podcast.net/podcast09/podcast_5e238698-941a-4afc-8883-dbecfda89821.xml'
req=urllib.request.Request(url,headers={'User-Agent':'Air-de-rien/1.0'})
with urllib.request.urlopen(req,timeout=45) as r: root=ET.fromstring(r.read())
items=[]
for item in root.findall('./channel/item')[:15]:
    en=item.find('enclosure')
    if en is not None and en.get('url','').startswith('https://'):
        items.append({'title':item.findtext('title',''),'date':item.findtext('pubDate',''),'audio':en.get('url')})
if not items: raise RuntimeError('No podcast items; preserving old data')
Path('data/podcasts.json').write_text(json.dumps(items,ensure_ascii=False,indent=2),encoding='utf-8')
