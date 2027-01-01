"""Mirror only videos in the official public YouTube Atom feed. No API key."""
from datetime import datetime, timezone
from pathlib import Path
import json, re, sys, time, urllib.request, xml.etree.ElementTree as ET
CHANNEL = 'UCkpWfRYA3kpkXz2Sa1R8a7w'
SOURCE = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL
ROOT = Path(__file__).resolve().parent
NS = {'a':'http://www.w3.org/2005/Atom','yt':'http://www.youtube.com/xml/schemas/2015'}
def fetch(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'HolySpiritFM-PublicVideoSync/1.0'}),timeout=25) as response:
                return response.read(2_000_000)
        except OSError:
            if attempt == 2: raise
            time.sleep(3)
def parse(raw, now):
    feed = ET.fromstring(raw)
    if feed.tag != '{'+NS['a']+'}feed' or feed.findtext('a:id',namespaces=NS) != 'yt:channel:'+CHANNEL[2:]:
        raise ValueError('Unexpected channel feed')
    videos = {}
    for entry in feed.findall('a:entry',NS):
        id = entry.findtext('yt:videoId',namespaces=NS) or ''
        channel = entry.findtext('yt:channelId',namespaces=NS)
        title = (entry.findtext('a:title',namespaces=NS) or '').strip()
        published = entry.findtext('a:published',namespaces=NS) or ''
        if channel != CHANNEL or not re.fullmatch(r'[A-Za-z0-9_-]{11}',id) or not title:
            raise ValueError('Invalid public entry')
        timestamp = datetime.fromisoformat(published.replace('Z','+00:00'))
        if timestamp > now: continue
        if re.search(r'一週一頌|Weekly Scripture Song',title,re.I): kind='song'
        elif re.search(r'聖靈FM\s*\d+\s*$',title,re.I): kind='film'
        else: kind='short'
        videos[id] = dict(id=id,title=title,published=timestamp.isoformat(),kind=kind)
    if not videos: raise ValueError('Empty feed; keep last verified snapshot')
    return sorted(videos.values(),key=lambda item:(item['published'],item['id']),reverse=True)
def sync(raw):
    rows=parse(raw,datetime.now(timezone.utc))
    # Local, small, public thumbnails: no visitor-dependent call to YouTube.
    for row in rows:
        filename=ROOT/(row['id']+'.jpg')
        if not filename.is_file():
            image=fetch('https://i.ytimg.com/vi/'+row['id']+'/mqdefault.jpg')
            if not image.startswith(b'\xff\xd8') or not image.endswith(b'\xff\xd9'):
                raise ValueError('Invalid thumbnail for '+row['id'])
            filename.write_bytes(image)
    manifest=ROOT/'videos.json'
    data=json.dumps({'channel':CHANNEL,'videos':rows},ensure_ascii=False,indent=2)+'\n'
    manifest.write_text(data,encoding='utf-8')
    for image in ROOT.glob('*.jpg'):
        if image.stem not in {row['id'] for row in rows}: image.unlink()
    print('Verified public feed:',len(rows),'videos')
if __name__ == '__main__':
    sync(Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else fetch(SOURCE))
