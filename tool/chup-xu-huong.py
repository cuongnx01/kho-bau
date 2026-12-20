#!/usr/bin/env python3
"""Chụp từ khóa đang hot từ Google Trends (RSS công khai chính thức), ghi data/trends.json
và nối thêm một ngày vào data/trends-history.json. Chỉ dùng thư viện có sẵn của Python.
Chạy tay:  python3 tool/chup-xu-huong.py      Chạy tự động: .github/workflows/xu-huong.yml"""
import json, os, sys, time, datetime, urllib.request, xml.etree.ElementTree as ET
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
NS = {'ht': 'https://trends.google.com/trending/rss'}
# nhóm hiển thị -> các mã nước Google Trends gộp lại
GROUPS = {'VN':['VN'],'US':['US'],'TH':['TH'],'JP':['JP'],'KR':['KR'],'ID':['ID'],'MY':['MY'],'PH':['PH'],'SG':['SG'],'IN':['IN'],
          'GB':['GB'],'DE':['DE'],'FR':['FR'],'EU':['IT','ES'],'AU':['AU'],'CA':['CA'],'AE':['AE','SA'],'BR':['BR'],'MX':['MX']}
NAMES = {'VN':'Việt Nam','US':'Mỹ','TH':'Thái Lan','JP':'Nhật Bản','KR':'Hàn Quốc','ID':'Indonesia','MY':'Malaysia','PH':'Philippines','SG':'Singapore','IN':'Ấn Độ','GB':'Anh','DE':'Đức','FR':'Pháp','EU':'EU khác (Ý, Tây Ban Nha)','AU':'Úc','CA':'Canada','AE':'Trung Đông (UAE, Saudi)','BR':'Brazil','MX':'Mexico'}
def fetch(geo):
    req = urllib.request.Request('https://trends.google.com/trending/rss?geo=' + geo, headers={'User-Agent': 'kho-bau-trends/1.0 (+https://cuongnx01.github.io/kho-bau/)'})
    for t in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25) as r: root = ET.fromstring(r.read())
            out = []
            for it in root.iter('item'):
                k = (it.findtext('title') or '').strip()
                if not k: continue
                tr = (it.findtext('ht:approx_traffic', '', NS) or '').strip()
                nw = it.find('ht:news_item', NS); n = ''
                if nw is not None: n = (nw.findtext('ht:news_item_title', '', NS) or '').strip()
                out.append({'k': k, 't': tr, 'n': n})
            return out
        except Exception as e:
            print('lỗi', geo, e, file=sys.stderr); time.sleep(2 + t * 3)
    return []
def main():
    os.makedirs(DATA, exist_ok=True)
    now = datetime.datetime.now(datetime.timezone.utc)
    geos = {}
    for g, codes in GROUPS.items():
        items, seen = [], set()
        for c in codes:
            for i in fetch(c):
                if i['k'].lower() in seen: continue
                seen.add(i['k'].lower()); items.append(i)
            time.sleep(0.6)
        if items: geos[g] = {'name': NAMES[g], 'items': items[:20]}
    if len(geos) < 5:
        print('Chỉ lấy được', len(geos), 'nước, giữ nguyên dữ liệu cũ.', file=sys.stderr); sys.exit(1)
    snap = {'updated': now.strftime('%Y-%m-%d %H:%M UTC'), 'source': 'Google Trends (RSS công khai)', 'geos': geos}
    json.dump(snap, open(os.path.join(DATA, 'trends.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    hp = os.path.join(DATA, 'trends-history.json')
    try: hist = json.load(open(hp, encoding='utf-8'))
    except Exception: hist = {'days': []}
    day = now.strftime('%Y-%m-%d')
    hist['days'] = [d for d in hist['days'] if d['d'] != day]
    hist['days'].append({'d': day, 'geos': {g: [i['k'] for i in v['items']] for g, v in geos.items()}})
    hist['days'] = sorted(hist['days'], key=lambda d: d['d'])[-400:]
    json.dump(hist, open(hp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('Đã chụp', len(geos), 'nước; lịch sử có', len(hist['days']), 'ngày.')
if __name__ == '__main__': main()
