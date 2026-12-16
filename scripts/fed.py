"""ดอกเบี้ยนโยบาย Fed (ช่วงเป้าหมาย) จาก FRED + ตารางประชุม FOMC → data/fed.json
- DFEDTARU / DFEDTARL = ขอบบน/ล่างของช่วงเป้าหมาย (รายวัน) จาก St. Louis Fed
- ตารางประชุมคัดจาก federalreserve.gov/monetarypolicy/fomccalendars.htm (วันประกาศ = วันที่สองของการประชุม)
  ต้องอัปเดตรายการนี้เมื่อ Fed ประกาศตารางปีใหม่
"""
import csv, io, json, os, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'fed.json')
FOMC = ['2026-01-28', '2026-03-18', '2026-04-29', '2026-06-17', '2026-07-29', '2026-09-16', '2026-10-28', '2026-12-09',
        '2027-01-27', '2027-03-17', '2027-04-28', '2027-06-09', '2027-07-28', '2027-09-15', '2027-10-27', '2027-11-17']


def series(sid):
    url = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + sid
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
        rows = list(csv.reader(io.StringIO(r.read().decode())))
    out = []
    for d, v in rows[1:]:
        try:
            out.append((d, float(v)))
        except ValueError:
            pass
    return out


def nyfed():
    """ช่วงเป้าหมายรายวันจาก NY Fed (EFFR) · [(date, lo, hi)] เรียงเก่า→ใหม่"""
    url = 'https://markets.newyorkfed.org/api/rates/unsecured/effr/last/400.json'
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
        R = json.load(r).get('refRates', [])
    out = [(x['effectiveDate'], float(x['targetRateFrom']), float(x['targetRateTo'])) for x in R if x.get('targetRateTo') is not None]
    return sorted(out)


def main():
    hi = lo = None
    try:                                         # แหล่งหลัก: NY Fed · สำรอง: FRED
        R = nyfed()
        if R:
            hi, lo = [(d, h) for d, l, h in R], [(d, l) for d, l, h in R]
    except Exception as e:
        print('fed: nyfed fail', e)
    if not hi:
        try:
            hi, lo = series('DFEDTARU'), series('DFEDTARL')
        except Exception as e:
            print('fed: fetch fail', e); return
    if not hi or not lo:
        print('fed: empty'); return
    last = hi[-1][1]
    chg = None
    for i in range(len(hi) - 1, 0, -1):          # หาครั้งล่าสุดที่ปรับดอกเบี้ย
        if hi[i][1] != hi[i - 1][1]:
            chg = {'date': hi[i][0], 'bp': round((hi[i][1] - hi[i - 1][1]) * 100)}
            break
    o = {'hi': last, 'lo': lo[-1][1], 'asof': hi[-1][0], 'last_change': chg, 'fomc': FOMC}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(o, f, separators=(',', ':'))
    print('fed', o['lo'], o['hi'], chg)


if __name__ == '__main__':
    main()
