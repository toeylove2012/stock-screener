"""ภาพรวมเศรษฐกิจ/ตลาดรายวัน: ตัวเลขจริงจาก Yahoo + ข่าวภาพรวมตลาด (ฟรี ไม่ต้องใช้ key)"""
import re, time
import news as newsmod
import pxlog

SERIES = {  # key: (สัญลักษณ์ Yahoo, ชื่อไทย, หน่วย)
    "spx": ("^GSPC", "S&P 500", "pt"), "ndx": ("^IXIC", "Nasdaq", "pt"),
    "tnx": ("^TNX", "บอนด์สหรัฐ 10 ปี", "%"), "vix": ("^VIX", "ดัชนีความกลัว VIX", "pt"),
    "oil": ("CL=F", "น้ำมันดิบ WTI", "$"), "gold": ("GC=F", "ทองคำ", "$"),
    "dxy": ("DX-Y.NYB", "ดัชนีดอลลาร์", "pt"), "btc": ("BTC-USD", "บิตคอยน์", "$"), "thb": ("THB=X", "เงินบาท ต่อ 1 ดอลลาร์", "฿"),
}
MACRO_TOPICS = [
    ("fed", r"\b(Fed|FOMC|Federal Reserve|rate cuts?|rate hikes?|interest rates?|central bank|Treasury yields?|bond yields?)\b"),
    ("tariff", r"\b(tariffs?|trade war|trade deal|trade talks|import duties|export controls?)\b"),
    ("cpi", r"\b(inflation|CPI|PCE|consumer prices|price index)\b"),
    ("jobs", r"\b(jobs report|payrolls|unemployment|jobless|labor market|hiring)\b"),
    ("wh", r"\b(White House|President|administration|executive order|Congress|Senate|shutdown|Treasury Secretary|stimulus|tax bill)\b"),
    ("oil", r"\b(oil|crude|OPEC|gasoline)\b"),
    ("china", r"\b(China|Beijing|Chinese)\b"),
    ("ai", r"\b(AI|artificial intelligence|AI bubble|data centers?)\b"),
    ("recession", r"\b(recession|slowdown|GDP|economy|economic growth)\b"),
]
MRE = [(k, re.compile(p, re.I)) for k, p in MACRO_TOPICS]


def mtopic(title):
    for k, rx in MRE:
        if rx.search(title):
            return k
    return None


def numbers(yf_mod):
    out = {}
    for k, (sym, name, unit) in SERIES.items():
        try:
            df = yf_mod.download(sym, period="1mo", interval="1d", auto_adjust=False, progress=False)
            c = df["Close"]
            if hasattr(c, "columns"): c = c.iloc[:, 0]
            c = [v for _, v in pxlog.merge("^" + k, pxlog.pairs(c))]
            if len(c) < 6: continue
            rec = {"n": name, "u": unit, "v": round(c[-1], 2), "d1": round((c[-1] / c[-2] - 1) * 100, 2),
                   "d5": round((c[-1] / c[-6] - 1) * 100, 2)}
            if k == "tnx":  # อัตราผลตอบแทน: บอกเป็น basis point
                rec["bp1"] = round((c[-1] - c[-2]) * 100); rec["bp5"] = round((c[-1] - c[-6]) * 100)
            out[k] = rec
        except Exception as e:
            print("ข้าม", sym, e)
    return out


def headlines(tk_cls, now=None):
    now = now or time.time()
    items = []
    for sym in ("SPY", "^GSPC", "^IXIC", "^TNX", "CL=F"):
        r = newsmod.fetch_one(sym, tk_cls)
        if r: items += r
    seen, out = set(), []
    for x in sorted(items, key=lambda x: x["ts"] or 0, reverse=True):
        if x["t"] in seen or not x["ts"] or now - x["ts"] > 3 * 86400: continue
        seen.add(x["t"]); tp = mtopic(x["t"])
        if tp: out.append(dict(x, tp=tp))
    return out[:15]


def build(yf_mod, tk_cls):
    m = {"asof": int(time.time()), "num": {}, "news": []}
    try: m["num"] = numbers(yf_mod)
    except Exception as e: print("ข้ามตัวเลขมหภาค:", e)
    try: m["news"] = headlines(tk_cls)
    except Exception as e: print("ข้ามข่าวมหภาค:", e)
    try:
        import translate as trmod
        TH = trmod.translate([x["t"] for x in m["news"]]); trmod.save()
        for x in m["news"]:
            if TH.get(x["t"].strip()): x["th"] = TH[x["t"].strip()]
    except Exception as e: print("ข้ามการแปลข่าวภาพรวม:", e)
    print(f"มหภาค: ตัวเลข {len(m['num'])} ชุด, ข่าว {len(m['news'])} ข่าว")
    return m
