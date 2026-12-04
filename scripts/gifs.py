"""ดึง GIF สำหรับคอมเมนต์แซวในฟีดเมือง จาก GIPHY วันละครั้ง (ประมาณ 10 คำค้น ต่ำกว่าโควตา 100 ครั้ง/ชม. มาก)
ผู้ใช้โหลดรูปตรงจาก CDN ของ GIPHY เท่านั้น ไม่มีใครเรียก API จากเครื่องผู้ใช้
ต้องตั้ง GitHub secret ชื่อ GIPHY_KEY · เนื้อหาเรต G · ต้องแสดง "Powered By GIPHY" ทุกครั้งที่โชว์ GIF
"""
import json, os, re, sys, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'gifs.json')
KEY = os.environ.get('GIPHY_KEY', '').strip()
Q = {  # ชื่อตรงกับสติกเกอร์ในเกม (STK)
    'moon': 'to the moon rocket', 'ice': 'sad ice cream', 'fine': 'everything is fine', 'smug': 'smug face',
    'hug': 'friends hug', 'clap': 'slow clap', 'pop': 'eating popcorn watching', 'gem': 'hold on tight',
    'cry': 'crying', 'flex': 'flexing muscles',
}
# กันเนื้อหาการเมือง/ความรุนแรง (เกมต้องเป็นกลางทางการเมือง)
BAN = re.compile(r'trump|biden|obama|harris|putin|election|vote|politic|president|congress|senate|democrat|republican|protest|war\b|gun|police|religio|church|pray|flag', re.I)


def main():
    if not KEY:
        print('GIPHY_KEY not set: skip'); return
    out = {}
    for k, q in Q.items():
        url = 'https://api.giphy.com/v1/gifs/search?' + urllib.parse.urlencode({'api_key': KEY, 'q': q, 'limit': 25, 'rating': 'g', 'lang': 'en'})
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                data = json.load(r).get('data', [])
        except Exception as e:
            print('fail', k, e); continue
        L = []
        for g in data:
            t = (g.get('title') or '') + ' ' + (g.get('slug') or '') + ' ' + (g.get('username') or '')
            if BAN.search(t):
                continue
            im = (g.get('images') or {}).get('fixed_width_small') or (g.get('images') or {}).get('fixed_width') or {}
            u = im.get('webp') or im.get('url')
            if not u:
                continue
            L.append({'id': g.get('id'), 'u': u.split('?')[0], 'w': int(im.get('width') or 100), 'h': int(im.get('height') or 100)})
            if len(L) >= 12:
                break
        if L:
            out[k] = L
        print(k, len(L))
    if not out:
        print('nothing fetched: keep old file'); return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'src': 'GIPHY', 'gifs': out}, f, separators=(',', ':'))


if __name__ == '__main__':
    main()
