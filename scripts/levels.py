"""จัดหมวดหุ้นอัตโนมัติ + คำนวณ "ด่านรับ" (แนวรับจากกราฟ) ทุกเช้า → data/levels.json
- หมวด: 🚀 rocket หุ้นซิ่ง · 🏔️ steady หุ้นโตมั่นคง · 💌 div หุ้นปันผล · 🔄 cycle หุ้นวัฏจักร · 🐣 new หุ้นใหม่ (กราฟยังน้อย)
- กันหมวดเด้งไปมา: ต้องเข้าเกณฑ์หมวดใหม่ 3 รอบติดกันก่อนย้าย (จำสถานะจากไฟล์เดิม)
- ด่านรับ: รวมจุดต่ำที่เคยเด้ง (swing low) · เส้น 50/200 วัน · โซนวอลุ่มหนาแน่น (POC/VAL) ที่อยู่ใกล้กัน = โซนเดียว
  ยิ่งหลายวิธีตรงกัน ยิ่ง "แข็ง" · เป็นข้อมูลกราฟ ไม่ใช่จุดซื้อ
ใช้ราคาย้อนหลังจากโฟลเดอร์ history/ (มีเฉพาะบนเครื่อง GitHub Actions)
"""
import json, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HIST = os.path.join(ROOT, 'history')
OUT = os.path.join(ROOT, 'data', 'levels.json')
SWITCH_AFTER = 3


def load(p, d=None):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return d


def sma(a, n):
    return sum(a[-n:]) / n if len(a) >= n else None


def atr(h, l, c, n=14):
    tr = [max(h[i] - l[i], abs(h[i] - c[i - 1]), abs(l[i] - c[i - 1])) for i in range(1, len(c)) if None not in (h[i], l[i], c[i - 1])]
    return sum(tr[-n:]) / min(n, len(tr)) if tr else None


def vprofile(h, l, c, v, bars=120, bins=40):
    """ระดับราคาที่มีการซื้อขายหนาแน่น (POC) และขอบล่างของโซน 70% (VAL)"""
    h, l, c, v = h[-bars:], l[-bars:], c[-bars:], v[-bars:]
    lo, hi = min(l), max(h)
    if hi <= lo:
        return None
    st = (hi - lo) / bins
    vol = [0.0] * bins
    for i in range(len(c)):
        a, b = int((l[i] - lo) / st), int((h[i] - lo) / st)
        a, b = max(0, min(bins - 1, a)), max(0, min(bins - 1, b))
        k = (v[i] or 0) / (b - a + 1)
        for j in range(a, b + 1):
            vol[j] += k
    p = max(range(bins), key=lambda j: vol[j])
    tot, acc, a, z = sum(vol), vol[p], p, p
    while acc < tot * 0.7 and (a > 0 or z < bins - 1):
        up = vol[z + 1] if z < bins - 1 else -1
        dn = vol[a - 1] if a > 0 else -1
        if up >= dn:
            z += 1; acc += up
        else:
            a -= 1; acc += dn
    return lo + (p + 0.5) * st, lo + a * st


def swings(l, w=5, bars=150):
    """จุดต่ำที่ราคาเคยกลับตัว: ต่ำสุดในช่วง ±w แท่ง"""
    l = l[-bars:]
    out = []
    for i in range(w, len(l) - w):
        if l[i] is not None and l[i] == min(x for x in l[i - w:i + w + 1] if x is not None):
            out.append(l[i])
    return out


def zones(px, cands, a):
    """รวมระดับที่ใกล้กันเป็นโซน · คะแนน = จำนวนวิธีที่ตรงกัน"""
    tol = max(px * 0.015, (a or 0) * 0.5)
    cands = sorted([x for x in cands if x[0] < px * 0.995 and x[0] > px * 0.6], key=lambda x: -x[0])
    Z = []
    for lv, lab in cands:
        if Z and Z[-1]['lo'] - lv <= tol:
            z = Z[-1]; z['lo'] = min(z['lo'], lv); z['labs'].add(lab); z['n'] += 1
        else:
            Z.append({'lo': lv, 'hi': lv, 'labs': {lab}, 'n': 1})
    out = []
    for z in Z[:4]:
        sc = len(z['labs']) + (1 if z['n'] >= 3 else 0)
        out.append([round(z['lo'], 2), round(z['hi'], 2), min(3, sc), sorted(z['labs'])])
    return out[:3]


def category(s, nbars, rk):
    """rk = อันดับความผันผวนเทียบทั้งตลาด 0..1 (ใช้อันดับแทนค่าตายตัว ช่วงตลาดผันผวนทั้งกระดานจะได้ไม่กลายเป็นหุ้นซิ่งหมด)"""
    if nbars < 63:
        return 'new'
    g = s.get('g') or 0
    if rk >= 0.8 or (g >= 25 and rk >= 0.65):
        return 'rocket'
    if s.get('sec') in ('พลังงาน', 'วัสดุ') or (s.get('sec') == 'อุตสาหกรรม' and rk >= 0.5):
        return 'cycle'
    if (s.get('div') or 0) >= 2.5 and rk < 0.6:
        return 'div'
    return 'steady'


def main():
    D = load(os.path.join(ROOT, 'data.json'))
    if not D or not os.path.isdir(HIST):
        print('levels: no data/history, skip'); return
    prev = (load(OUT, {}) or {}).get('v', {})
    out, n = {}, 0
    # รอบแรก: ATR% ของทุกตัว เพื่อจัดอันดับความผันผวน
    AP = {}
    for s in D['stocks']:
        h = load(os.path.join(HIST, s['t'].replace('.', '-') + '.json'))
        if h and s.get('px') and len(h.get('c') or []) >= 20 and len(h.get('h') or []) == len(h.get('c') or []):
            a = atr(h['h'], h['l'], h['c'])
            if a:
                AP[s['t']] = a / s['px'] * 100
    order = sorted(AP.values())
    def rank(v):
        import bisect
        return bisect.bisect_left(order, v) / max(1, len(order) - 1)
    for s in D['stocks']:
        t, px = s['t'], s.get('px')
        h = load(os.path.join(HIST, t.replace('.', '-') + '.json'))
        if not h or not px:
            continue
        H, L, C, V, LC = h.get('h') or [], h.get('l') or [], h.get('c') or [], h.get('v') or [], h.get('lc') or h.get('c') or []
        if len(C) < 20 or len(H) != len(C):
            continue
        a = atr(H, L, C)
        atrp = a / px * 100 if a else 0
        new = category(s, len(LC), rank(atrp))
        p = prev.get(t) or {}
        cur, cand, cn = p.get('cat'), p.get('cand'), p.get('cn', 0)
        if cur is None or cur == new:
            cur, cand, cn = new, None, 0
        else:
            cn = cn + 1 if cand == new else 1
            cand = new
            if cn >= SWITCH_AFTER:
                cur, cand, cn = new, None, 0
        m50, m200 = sma(LC, 50), sma(LC, 200)
        cands = [(x, 'swing') for x in swings(L)]
        if m50: cands.append((m50, 'ma50'))
        if m200: cands.append((m200, 'ma200'))
        vp = vprofile(H, L, C, V) if V and len(V) == len(C) else None
        if vp:
            cands += [(vp[0], 'poc'), (vp[1], 'val')]
        rec = {'cat': cur, 'atr': round(a, 2) if a else None, 'atrp': round(atrp, 2),
               'm50': round(m50, 2) if m50 else None, 'm200': round(m200, 2) if m200 else None,
               'sup': zones(px, cands, a)}
        if len(LC) >= 60:                       # สูง/ต่ำสุดรอบ 52 สัปดาห์ (ราคาปิด) ใช้แจ้งเตือน "ทำจุดสูงสุดใหม่"
            w = LC[-252:]
            rec['h52'], rec['l52'] = round(max(w), 2), round(min(w), 2)
        if cand:
            rec['cand'], rec['cn'] = cand, cn
        out[t] = rec; n += 1
    if n < 40:
        print('levels: too few (%d), keep old' % n); return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'date': datetime.date.today().isoformat(), 'v': out}, f, ensure_ascii=False, separators=(',', ':'))
    from collections import Counter
    print('levels', n, dict(Counter(r['cat'] for r in out.values())))


if __name__ == '__main__':
    main()
