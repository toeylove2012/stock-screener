"""บันทึกเหตุการณ์สั้นๆ ไว้ให้ฟีดเมืองเล่าต่อเนื่องได้ (เช่น เมื่อวานลุ้นงบ → วันนี้ประกาศแล้ว)

เก็บเฉพาะที่ต้องใช้อ้างอิงย้อนหลัง และลบของเก่ากว่า KEEP_DAYS อัตโนมัติ ไฟล์จึงไม่บวม
  e = ก่อนประกาศงบ (จดราคาไว้ตอนนั้น)   m = วันที่ราคาขยับแรง
"""
import json, os, datetime as dt
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'feedlog.json')
KEEP_DAYS = 45
BIG_MOVE = 7.0


def load(p, d):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return d


def main():
    data = load(os.path.join(ROOT, 'data.json'), {})
    ev = load(os.path.join(ROOT, 'events.json'), {}).get('ev', {})
    log = load(OUT, {}).get('log', [])
    now = dt.datetime.now(ZoneInfo('America/New_York'))
    day = now.date() - dt.timedelta(days=1 if now.hour < 16 else 0)   # วันที่ของราคาปิดล่าสุด
    while day.weekday() >= 5:
        day -= dt.timedelta(days=1)
    if True:
        d = day.isoformat()
        have = {(x['k'], x['t'], x.get('e') or x['d']) for x in log}
        n = 0
        for s in data.get('stocks', []):
            t, px, chg = s.get('t'), s.get('px'), s.get('chg')
            if not t or not px:
                continue
            e = (ev.get(t) or {}).get('e')
            if e:
                try:
                    left = (dt.date.fromisoformat(e) - day).days
                except ValueError:
                    left = -1
                if 0 <= left <= 3 and ('e', t, e) not in have:
                    log.append({'k': 'e', 't': t, 'd': d, 'e': e, 'px': round(px, 2)})
                    n += 1
            if chg is not None and abs(chg) >= BIG_MOVE and ('m', t, d) not in have:
                log.append({'k': 'm', 't': t, 'd': d, 'px': round(px, 2), 'chg': round(chg, 2)})
                n += 1
        print('new entries:', n)
    cut = (day - dt.timedelta(days=KEEP_DAYS)).isoformat()
    log = [x for x in log if x['d'] >= cut]
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'updated_at': day.isoformat(), 'log': log}, f, ensure_ascii=False, separators=(',', ':'))
    print('kept:', len(log))


if __name__ == '__main__':
    main()
