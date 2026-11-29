"""คำนวณโครงสร้างราคาแบบ SMC/ICT จากแท่งเทียนรายวัน (ตรรกะเดียวกับที่วาดบนกราฟใน index.html)
ใช้ Python ล้วน ไม่ต้องพึ่งแพ็กเกจเพิ่ม"""

LOOKBACK = 5      # swing = จุดสูง/ต่ำสุดเมื่อเทียบ 5 แท่งซ้ายและขวา
WINDOW = 20       # เหตุการณ์ที่ "เพิ่งเกิด" = ภายใน 20 แท่งล่าสุด
MIN_GAP = 0.003   # FVG เล็กกว่า 0.3% ของราคาไม่นับ


def analyze(o, h, l, c, L=LOOKBACK):
    n = len(c)
    out = {"fvg": [], "ev": [], "ob": [], "fib": None, "sw": [], "tr": 0}
    for i in range(2, n):
        z = None
        if l[i] > h[i - 2]:
            z = {"dir": 1, "top": l[i], "bot": h[i - 2]}
        elif h[i] < l[i - 2]:
            z = {"dir": -1, "top": l[i - 2], "bot": h[i]}
        if not z or (z["top"] - z["bot"]) / c[i] < MIN_GAP:
            continue
        z["i"] = i - 2
        z["mit"] = any((l[j] <= z["bot"]) if z["dir"] > 0 else (h[j] >= z["top"]) for j in range(i + 1, n))
        out["fvg"].append(z)
    piv = []
    for i in range(L, n - L):
        isH = isL = True
        for k in range(1, L + 1):
            if h[i - k] > h[i] or h[i + k] >= h[i]:
                isH = False
            if l[i - k] < l[i] or l[i + k] <= l[i]:
                isL = False
        if isH:
            piv.append({"i": i, "p": h[i], "t": "H", "conf": i + L})
        if isL:
            piv.append({"i": i, "p": l[i], "t": "L", "conf": i + L})
    piv.sort(key=lambda p: p["conf"])  # sort เสถียร เหมือน JS
    lastH = lastL = None
    trend = 0
    pi = 0
    for k in range(n):
        while pi < len(piv) and piv[pi]["conf"] <= k:
            if piv[pi]["t"] == "H":
                lastH = piv[pi]
            else:
                lastL = piv[pi]
            pi += 1
        if lastH and h[k] > lastH["p"] and c[k] <= lastH["p"]:
            out["sw"].append({"dir": -1, "k": k})   # กวาดสภาพคล่องด้านบน
        if lastL and l[k] < lastL["p"] and c[k] >= lastL["p"]:
            out["sw"].append({"dir": 1, "k": k})    # กวาดสภาพคล่องด้านล่าง
        if lastH and c[k] > lastH["p"]:
            out["ev"].append({"type": "CHoCH" if trend == -1 else "BOS", "dir": 1, "from": lastH["i"], "to": k, "p": lastH["p"]})
            s = lastL["i"] if lastL else lastH["i"]
            b = -1
            for j in range(s, k):
                if c[j] < o[j] and (b < 0 or l[j] < l[b]):
                    b = j
            if b >= 0:
                ob = {"dir": 1, "i": b, "top": h[b], "bot": l[b]}
                ob["mit"] = any(c[m] < ob["bot"] for m in range(k + 1, n))
                out["ob"].append(ob)
            trend = 1
            lastH = None
        elif lastL and c[k] < lastL["p"]:
            out["ev"].append({"type": "CHoCH" if trend == 1 else "BOS", "dir": -1, "from": lastL["i"], "to": k, "p": lastL["p"]})
            s = lastH["i"] if lastH else lastL["i"]
            b = -1
            for j in range(s, k):
                if c[j] > o[j] and (b < 0 or h[j] > h[b]):
                    b = j
            if b >= 0:
                ob = {"dir": -1, "i": b, "top": h[b], "bot": l[b]}
                ob["mit"] = any(c[m] > ob["top"] for m in range(k + 1, n))
                out["ob"].append(ob)
            trend = -1
            lastL = None
    out["tr"] = trend
    ph = pl = None
    for p in piv:
        if p["t"] == "H":
            if ph is None or p["i"] > ph["i"]:
                ph = p
        else:
            if pl is None or p["i"] > pl["i"]:
                pl = p
    if ph and pl:
        up = ph["i"] > pl["i"]
        r = ph["p"] - pl["p"]
        out["fib"] = {"dir": "up" if up else "down", "hi": ph["p"], "lo": pl["p"], "hiI": ph["i"], "loI": pl["i"],
                      "levels": [{"r": x, "p": (ph["p"] - x * r) if up else (pl["p"] + x * r)} for x in (0.382, 0.5, 0.618, 0.786)]}
    return out


def flags(o, h, l, c):
    """สรุปเป็นสถานะสำหรับฟิลเตอร์ในตาราง; คืน None ถ้าข้อมูลสั้นเกินไป"""
    n = len(c)
    if n < 30:
        return None
    R = analyze(o, h, l, c)
    ago = lambda i: n - 1 - i
    last = c[-1]
    f = R["fib"]
    dr = pd = ote = 0
    if f and f["hi"] > f["lo"]:
        r = f["hi"] - f["lo"]
        dr = 1 if f["dir"] == "up" else -1
        pd = round((last - f["lo"]) / r * 100)
        lo_, hi_ = (f["hi"] - 0.79 * r, f["hi"] - 0.62 * r) if dr == 1 else (f["lo"] + 0.62 * r, f["lo"] + 0.79 * r)
        ote = 1 if lo_ <= last <= hi_ else 0
    def inzone(zs):
        for z in reversed(zs):
            if not z["mit"] and l[-1] <= z["top"] and h[-1] >= z["bot"]:
                return z["dir"]
        return 0
    fvg, ob = inzone(R["fvg"]), inzone(R["ob"])
    mss = None
    for e in reversed(R["ev"]):
        if e["type"] == "CHoCH":
            if ago(e["to"]) <= WINDOW:
                mss = [e["dir"], ago(e["to"])]
            break
    sw = None
    if R["sw"]:
        s = R["sw"][-1]
        if ago(s["k"]) <= WINDOW:
            sw = [s["dir"], ago(s["k"])]
    def side(d):
        sweeps = [s for s in R["sw"] if s["dir"] == d and ago(s["k"]) <= WINDOW]
        sk = sweeps[-1]["k"] if sweeps else None
        mss_after = sk is not None and any(e["dir"] == d and e["to"] >= sk and ago(e["to"]) <= WINDOW for e in R["ev"])
        zone_pd = dr == d and ((pd <= 50) if d == 1 else (pd >= 50))
        entry = dr == d and (ote == 1 or fvg == d or ob == d)
        return [int(sk is not None), int(mss_after), int(R["tr"] == d), int(zone_pd), int(entry)]
    cb, cs = side(1), side(-1)
    st = 1 if all(cb) else (-1 if all(cs) else 0)
    return {"tr": R["tr"], "mss": mss, "sw": sw, "dr": dr, "pd": pd, "ote": ote, "fvg": fvg, "ob": ob, "cb": cb, "cs": cs, "st": st}


def volume_profile(h, l, v, bins=50, va=0.7):
    """Volume Profile แบบประมาณจากแท่งรายวัน: กระจายวอลุ่มของแต่ละวันเท่าๆ กันตามช่วงสูง-ต่ำของวันนั้น
    คืน (poc, vah, val, ราคากลางของแต่ละช่อง, วอลุ่มต่อช่อง)"""
    lo, hi = min(l), max(h)
    if not hi > lo:
        return None
    step = (hi - lo) / bins
    vol = [0.0] * bins
    for H, L, V in zip(h, l, v):
        if not V:
            continue
        if H <= L:
            vol[min(bins - 1, int((L - lo) / step))] += V
            continue
        b0, b1 = int((L - lo) / step), min(bins - 1, int((H - lo) / step))
        for b in range(b0, b1 + 1):
            ov = min(H, lo + (b + 1) * step) - max(L, lo + b * step)
            if ov > 0:
                vol[b] += V * ov / (H - L)
    tot = sum(vol)
    if tot <= 0:
        return None
    p = max(range(bins), key=lambda b: (vol[b], -b))
    a = z = p
    acc = vol[p]
    while acc < va * tot and (a > 0 or z < bins - 1):
        up = vol[z + 1] if z < bins - 1 else -1
        dn = vol[a - 1] if a > 0 else -1
        if up >= dn:
            z += 1; acc += up
        else:
            a -= 1; acc += dn
    mid = lambda b: lo + (b + 0.5) * step
    return {"poc": round(mid(p), 2), "vah": round(lo + (z + 1) * step, 2), "val": round(lo + a * step, 2)}
