# Builds img/food/<id>.webp and img/credits.json from img/picks.json.
# Each pick is a Wikimedia Commons search (q) and which acceptable result to use (k; -1 = none).
# Only freely licensed files are accepted (public domain, CC0, CC BY, CC BY-SA); images are cropped square and resized.
import json, re, io, os, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image
UA = {'User-Agent': 'WorkoutWithMeBuild/1.1 (https://github.com/prudhviprabhatm91/workoutwithme; static site image cache)'}
T0 = time.time()
OK = re.compile(r'^(cc0|public domain|pd\b|pd-|cc[ -]by(-sa)?[ -]\d)', re.I)
def get(u):
    err = None
    for t in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20).read()
        except urllib.error.HTTPError as e:
            err = e; ra = e.headers.get('Retry-After')
            time.sleep(min(30, int(ra)) if ra and ra.isdigit() else 3 + 4 * t)
        except Exception as e:
            err = e; time.sleep(3 + 4 * t)
    raise err
def strip(h): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h or '')).strip()
def cands(q):
    u = ('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch='
         + urllib.parse.quote(q + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=330&iiextmetadatafilter=LicenseShortName|Artist|LicenseUrl')
    for t in range(4):
        j = json.loads(get(u))
        if 'query' in j: break
        print('  no results yet', q, str(j.get('error') or j)[:160], flush=True); time.sleep(5 + 10 * t)
    ps = sorted(((j.get('query') or {}).get('pages') or {}).values(), key=lambda p: p['index'])
    out = []
    for p in ps:
        i = (p.get('imageinfo') or [None])[0]
        if not i: continue
        m = i.get('extmetadata') or {}; lic = (m.get('LicenseShortName') or {}).get('value', '')
        if not re.search('jpeg|png|webp', i['mime']) or i['width'] < 300: continue
        r = i['width'] / i['height']
        if not (0.45 < r < 2.2) or not OK.search(lic) or re.search('NC|ND', lic): continue
        out.append({'title': p['title'], 'thumb': i['thumburl'], 'page': i['descriptionurl'], 'license': lic,
                    'licenseUrl': (m.get('LicenseUrl') or {}).get('value', ''), 'artist': strip((m.get('Artist') or {}).get('value', ''))[:120]})
    return out
picks = json.load(open('img/picks.json')); os.makedirs('img/food', exist_ok=True)
# keep pictures already fetched for the same search and choice, so a rerun only fills the gaps
try: credits = json.load(open('img/credits.json'))
except Exception: credits = {}
for fid in list(credits):
    p = picks.get(fid)
    if not p or p.get('k', 0) < 0 or credits[fid].get('q') != p['q'] or credits[fid].get('k') != p.get('k', 0) or not os.path.exists(f'img/food/{fid}.webp'):
        credits.pop(fid)
        if os.path.exists(f'img/food/{fid}.webp'): os.remove(f'img/food/{fid}.webp')
def save():
    json.dump(credits, open('img/credits.json', 'w'), indent=0, ensure_ascii=False)
for fid, p in picks.items():
    if p.get('k', 0) < 0 or fid in credits: continue
    if time.time() - T0 > 20 * 60: print('time budget used, stopping', flush=True); break
    try:
        cs = cands(p['q']); c = cs[p.get('k', 0)]
        im = Image.open(io.BytesIO(get(c['thumb']))).convert('RGB'); w, h = im.size; s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((240, 240), Image.LANCZOS)
        im.save(f'img/food/{fid}.webp', 'WEBP', quality=68, method=6)
        credits[fid] = {k: c[k] for k in ('title', 'page', 'license', 'licenseUrl', 'artist')}
        credits[fid].update(q=p['q'], k=p.get('k', 0))
        print('ok', fid, c['title'], flush=True); save()
    except Exception as e:
        print('skip', fid, e, flush=True)
    time.sleep(1.5)
save()
print(len(credits), 'images')
