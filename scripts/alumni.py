"""ศิษย์เก่า: หุ้นที่หลุดจาก S&P 500 / Nasdaq-100 ยังดึงราคาต่ออีก 180 วัน
เพื่อให้คนที่ถืออยู่ยังเห็นราคา กำไร/ขาดทุน แผนเก็บกำไร และแจ้งเตือนในบัญชีบ้าน
- data/members.json = รายชื่อสมาชิกล่าสุด (ใช้เทียบว่าตัวไหนหลุด)
- ต้องหายจากรายชื่อ 2 รอบติดกันถึงนับว่าหลุดจริง (กันกรณีดึงข้อมูลพลาดชั่วคราว)
- data/alumni.json = {T: {n, sec, since, px, chg, d}}
"""
import json, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEM = os.path.join(ROOT, 'data', 'members.json')
ALU = os.path.join(ROOT, 'data', 'alumni.json')
KEEP_DAYS = 180


def load(p, d):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return d


def save(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(o, f, ensure_ascii=False, separators=(',', ':'))


def main():
    D = load(os.path.join(ROOT, 'data.json'), None)
    if not D or len(D.get('stocks', [])) < 400:
        print('alumni: data.json looks incomplete, skip'); return
    today = datetime.date.today()
    cur = {s['t']: {'n': s.get('n', ''), 'sec': s.get('sec', '')} for s in D['stocks']}
    mem = load(MEM, {})
    old, miss = mem.get('v', {}), mem.get('miss', {})
    alu = load(ALU, {})
    for t in list(alu):                      # กลับเข้าดัชนี หรือครบ 180 วัน → เลิกติดตาม
        try:
            age = (today - datetime.date.fromisoformat(alu[t]['since'])).days
        except Exception:
            age = 0
        if t in cur or age > KEEP_DAYS:
            del alu[t]
    nmiss = {}
    for t, info in old.items():
        if t in cur or t in alu:
            continue
        k = miss.get(t, 0) + 1
        if k >= 2:
            alu[t] = {'n': info.get('n', ''), 'sec': info.get('sec', ''), 'since': today.isoformat()}
            print('alumni: %s left the index' % t)
        else:
            nmiss[t] = k
    keepold = {t: old[t] for t in nmiss}     # ยังไม่ยืนยันว่าหลุด เก็บไว้เทียบรอบหน้า
    save(MEM, {'date': today.isoformat(), 'v': {**keepold, **cur}, 'miss': nmiss})
    if alu:
        try:
            import yfinance as yf
            df = yf.download([t.replace('.', '-') for t in alu], period='5d', interval='1d', auto_adjust=False, progress=False, group_by='ticker')
            for t in alu:
                try:
                    c = (df[t.replace('.', '-')] if len(alu) > 1 else df)['Close'].dropna()
                    if len(c) >= 1:
                        alu[t]['px'] = round(float(c.iloc[-1]), 2)
                        alu[t]['chg'] = round((float(c.iloc[-1]) / float(c.iloc[-2]) - 1) * 100, 2) if len(c) >= 2 else None
                        alu[t]['d'] = str(c.index[-1].date())
                except Exception as e:
                    print('alumni price fail', t, e)
        except Exception as e:
            print('alumni download fail', e)
    save(ALU, alu)
    print('alumni', len(alu), 'members', len(cur))


if __name__ == '__main__':
    main()
