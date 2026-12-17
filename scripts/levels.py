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


def pivots(a, w=4, hi=True):
    """จุดกลับตัว (index, ราคา) ในซีรีส์ · hi=True หาจุดสูง"""
    out = []
    for i in range(w, len(a) - w):
        seg = a[i - w:i + w + 1]
        if None in seg:
            continue
        if (hi and a[i] == max(seg)) or (not hi and a[i] == min(seg)):
            out.append((i, a[i]))
    return out


def slope_r2(y):
    n = len(y); xs = range(n); mx = (n - 1) / 2; my = sum(y) / n
    sxy = sum((x - mx) * (v - my) for x, v in zip(xs, y)); sxx = sum((x - mx) ** 2 for x in xs)
    b = sxy / sxx if sxx else 0
    ss = sum((v - my) ** 2 for v in y)
    r2 = (b * b * sxx / ss) if ss else 0
    return b, r2


def scale(H, L, C, V, LC, px, a, sup):
    """⚖️ ตาชั่งกราฟ: นับสัญญาณขาขึ้น/ขาลงจากกราฟรายวัน 6 หัวข้อ + จุดที่หลายเส้นกองกัน
    คืน {'u':[[code, ค่า]], 'd':[[code, ค่า]], 'z':[lo,hi,จำนวน]} · code แปลเป็นข้อความไทยในหน้าเว็บ (levels.js)"""
    U, D = [], []
    n = len(C)
    if n < 60 or not a:
        return None
    sm = lambda arr, k, off=0: sum(arr[n - k - off:n - off]) / k
    # 1) แนวโน้ม: จุดสูง/ต่ำล่าสุด 2 จุด (ช่วง ~3 เดือน)
    ph, pl = pivots(H[-70:], hi=True), pivots(L[-70:], hi=False)
    if len(ph) >= 2 and len(pl) >= 2:
        if ph[-1][1] > ph[-2][1] and pl[-1][1] > pl[-2][1]:
            U.append(['hhhl'])
        elif ph[-1][1] < ph[-2][1] and pl[-1][1] < pl[-2][1]:
            D.append(['lhll'])
    # 2) Volume: วันขึ้น vs วันลง (20 วัน) · ย่อแล้ว volume หด · ลงพร้อม volume หนา
    if V and len(V) == n and all(v is not None for v in V[-21:]):
        up = [V[i] for i in range(n - 20, n) if C[i] > C[i - 1]]; dn = [V[i] for i in range(n - 20, n) if C[i] < C[i - 1]]
        avg20 = sum(V[-20:]) / 20
        if up and dn:
            r = (sum(up) / len(up)) / (sum(dn) / len(dn))
            if r >= 1.2: U.append(['volup', round(r, 1)])
            elif r <= 0.83: D.append(['voldn', round(1 / r, 1)])
        k = 0
        while k < 5 and C[n - 1 - k] < C[n - 2 - k]:
            k += 1
        if k >= 2 and sum(V[n - k:]) / k < 0.8 * avg20:
            U.append(['dry', k])
        if C[-1] < C[-2] and V[-1] > 1.6 * avg20:
            D.append(['heavy', round(V[-1] / avg20, 1)])
    # 3) เส้น 10/20/50 วัน: หันหัวขึ้นและรองอยู่ใต้ราคา / หันหัวลงและกดอยู่เหนือราคา
    bu = bd = 0
    for k in (10, 20, 50):
        if len(LC) < k + 5: continue
        m, m5 = sum(LC[-k:]) / k, sum(LC[-k - 5:-5]) / k
        if m > m5 and px > m: bu += 1
        elif m < m5 and px < m: bd += 1
    if bu >= 2: U.append(['ma', bu])
    if bd >= 2: D.append(['ma', bd])
    # 4) รูปแบบ: แกว่งแคบลงในขาขึ้น / เดินในช่องขาลง
    r10 = max(H[-10:]) - min(L[-10:]); r30 = max(H[-40:-10]) - min(L[-40:-10])
    b, r2 = slope_r2(C[-20:])
    if r30 and r10 / r30 < 0.5 and (sum(LC[-50:]) / 50 if len(LC) >= 50 else 0) < px:
        U.append(['tight', round(r10 / r30 * 100)])
    if b < 0 and r2 >= 0.6:
        D.append(['chan', round(b / px * 100 * 20, 1)])
    # 5) จุดสูง/ต่ำเดิม: ย่อมาแตะจุดสูงเดิมที่เคยทะลุ / หลุดจุดต่ำล่าสุด
    oldh = [v for i, v in pivots(H[-90:-8], hi=True)]
    if oldh:
        lv = max([v for v in oldh if v < px] or [0])
        if lv and px - lv <= 1.0 * a and max(C[-15:]) > lv * 1.02:
            U.append(['retest', round(lv, 2)])
    if pl and C[-1] < pl[-1][1] and len(L[-70:]) - pl[-1][0] > 3:
        D.append(['brklow', round(pl[-1][1], 2)])
    # 6) เส้น 200 วัน
    if len(LC) >= 205:
        m200, m200p = sum(LC[-200:]) / 200, sum(LC[-205:-5]) / 200
        if 0 <= px - m200 <= 1.5 * a and min(L[-5:]) <= m200 * 1.01 and m200 >= m200p:
            U.append(['ma200hold', round(m200, 2)])
        elif px < m200 and C[-4] < m200 and C[-8] > m200:
            D.append(['ma200lost', round(m200, 2)])
    # จุดที่หลายเส้นกองกัน (ใกล้ราคา): เส้น 10/20/50/200 + ด่านรับ อยู่ห่างกันไม่เกิน 1 ATR
    lv = []
    for k, nm in ((10, 'm10'), (20, 'm20'), (50, 'm50'), (200, 'm200')):
        if len(LC) >= k: lv.append((sum(LC[-k:]) / k, nm))
    for z in (sup or [])[:2]:
        lv.append(((z[0] + z[1]) / 2, 'sup'))
    near = sorted([x for x in lv if px - 1.5 * a <= x[0] <= px + 0.3 * a])
    best = None
    for i in range(len(near)):
        grp = [x for x in near if near[i][0] <= x[0] <= near[i][0] + a]
        if len(grp) >= 3 and (not best or len(grp) > best[2]):
            best = [round(grp[0][0], 2), round(grp[-1][0], 2), len(grp)]
    if best:
        U.append(['stack', best[2]])
    return {'u': U, 'd': D, 'z': best}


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
        try:
            sc = scale(H, L, C, V, LC, px, a, rec['sup'])
            if sc: rec['sc'] = sc
        except Exception as e:
            print('scale fail', t, e)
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
