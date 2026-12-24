"""ดึงรายชื่อหุ้น S&P 500 + Nasdaq-100 จาก Wikipedia แล้วดึงตัวเลขจาก Yahoo Finance (yfinance) เขียน data.json
ตัวไหนดึงไม่ได้ จะคงค่าเดิม ตัวไหนข้อมูลขาดก็ปล่อยว่าง ไม่ทำให้ทั้งระบบพัง"""
import json, os, sys, io, time, datetime
from concurrent.futures import ThreadPoolExecutor
import ict
import news as newsmod
import macro as macromod
import pxlog

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data.json")
SEED = os.path.join(ROOT, "data", "seed.json")
MIN_OK_RATIO = 0.5     # ดึงสำเร็จน้อยกว่าครึ่งของรายชื่อ = ไม่เขียนทับ
MAX_PX_MOVE = 0.35     # ราคาเปลี่ยนเกินนี้ในรอบเดียว = ถือว่าผิดปกติ คงค่าเดิม
WORKERS = 4
UA = {"User-Agent": "Mozilla/5.0 (stock-screener; github-actions)"}
IDX_TAGS = ("S&P 500", "Nasdaq-100")
HIST_DIR = os.path.join(ROOT, "history")
NEWS_DIR = os.path.join(ROOT, "news")
CLOSES = {}   # ticker -> (วันที่, ราคาปิด) 40 วันล่าสุด ใช้วัดผลกระทบของข่าว; "^MKT" = S&P 500 (SPY)
EMA_SPANS = (9, 20, 50, 100, 200)
KEEP_BARS = 170        # จำนวนแท่งที่เก็บ (ประมาณ 8 เดือน) EMA คำนวณจากราคา 2 ปีจึงไม่เพี้ยนช่วงต้น
FIELDS = "px mc ev pe fpe peg ps eve gm om nm rev gp fcf div roe de g".split()

YAHOO_SECTOR_TH = {"Technology": "เทคโนโลยี", "Communication Services": "สื่อสาร", "Consumer Cyclical": "สินค้าฟุ่มเฟือย", "Healthcare": "เฮลท์แคร์", "Consumer Defensive": "สินค้าจำเป็น", "Financial Services": "การเงิน", "Energy": "พลังงาน", "Industrials": "อุตสาหกรรม", "Basic Materials": "วัสดุ", "Real Estate": "อสังหาริมทรัพย์", "Utilities": "สาธารณูปโภค"}
SECTOR_TH = {
    "Information Technology": "เทคโนโลยี", "Communication Services": "สื่อสาร",
    "Consumer Discretionary": "สินค้าฟุ่มเฟือย", "Health Care": "เฮลท์แคร์",
    "Consumer Staples": "สินค้าจำเป็น", "Financials": "การเงิน", "Energy": "พลังงาน",
    "Industrials": "อุตสาหกรรม", "Materials": "วัสดุ", "Real Estate": "อสังหาริมทรัพย์",
    "Utilities": "สาธารณูปโภค",
}
# คำในชื่อ Sub-Industry -> ธีม (เติมให้อัตโนมัติ ไม่ลบธีมที่ใส่ไว้เอง)
THEME_RULES = [
    ("Semiconductor", "เซมิคอนดักเตอร์"), ("Pharmaceutical", "ยา & เฮลท์แคร์"), ("Biotechnology", "ยา & เฮลท์แคร์"),
    ("Life Sciences", "ยา & เฮลท์แคร์"), ("Software", "Cloud & ซอฟต์แวร์"), ("Banks", "ธนาคาร"),
    ("Oil & Gas", "พลังงาน"), ("Aerospace", "กลาโหม & อุตสาหกรรม"), ("Payment", "ชำระเงิน"),
    ("Interactive Media", "โฆษณาดิจิทัล"), ("Broadline Retail", "อีคอมเมิร์ซ"), ("REIT", "REITs"),
    ("Tobacco", "Defensive"), ("Soft Drinks", "Defensive"), ("Household Products", "Defensive"),
    ("Packaged Foods", "Defensive"), ("Food Retail", "Defensive"), ("Electric Utilities", "Defensive"),
]

def num(x):
    try:
        if x is None: return None
        x = float(x)
        return None if x != x else x
    except Exception:
        return None

def b(x):
    x = num(x); return None if x is None else round(x / 1e9, 3)

def pct(x):
    x = num(x); return None if x is None else round(x * 100, 2)

# ---------- รายชื่อหุ้น ----------
def wiki_tables(url):
    import pandas as pd, requests
    html = requests.get(url, headers=UA, timeout=30).text
    return pd.read_html(io.StringIO(html))

def _clean(sym):
    return str(sym).strip().replace(" ", "")

def load_universe():
    """คืน dict ticker -> {n, sec_en, sub, idx:set} หรือ None ถ้าดึงไม่ได้เลย"""
    uni = {}
    try:
        t = wiki_tables("https://en.wikipedia.org/wiki/List_of_S%26P_500_companies")[0]
        for _, r in t.iterrows():
            s = _clean(r["Symbol"])
            uni.setdefault(s, dict(n=str(r["Security"]), sec_en=str(r["GICS Sector"]), sub=str(r.get("GICS Sub-Industry", "")), idx=set()))["idx"].add("S&P 500")
    except Exception as e:
        print("ดึงรายชื่อ S&P 500 ไม่ได้:", e)
    for t, name, sec_en, sub in nasdaq100_list():
        u = uni.setdefault(t, dict(n=name, sec_en=sec_en, sub=sub, idx=set()))
        u["idx"].add("Nasdaq-100")
    return uni or None


# รายชื่อสำรอง ใช้เมื่อดึง Nasdaq-100 จากเว็บไม่ได้ (ณ 28 พ.ย. 2569 อาจตกรุ่นได้ แต่ยังดีกว่าไม่มี)
NASDAQ100_FALLBACK = ("NVDA AAPL MSFT AMZN GOOGL GOOG AVGO META TSLA ASML COST MU PLTR AMD NFLX CSCO AZN LRCX AMAT INTC TMUS KLAC LIN SHOP "
    "PEP APP ISRG AMGN TXN QCOM BKNG GILD INTU PDD ADI HON PANW ADBE CRWD ARM VRTX CEG SBUX ADP MELI CMCSA SNPS DASH MAR CDNS ORLY ABNB "
    "CTAS REGN MNST MDLZ WBD MRVL CSX AEP PCAR ROST NXPI IDXX ADSK FTNT TRI PYPL EA BKR AXON MSTR FAST WDAY EXC ROP XEL TTWO FANG DDOG "
    "CTSH MCHP CCEP PAYX CPRT GEHC KDP ODFL ZS TEAM VRSK KHC CSGP DXCM CHTR ON BIIB LULU GFS TTD CDW").split()

def _rows_from_tables(tables):
    """หาตารางที่มีคอลัมน์ชื่อบริษัทและสัญลักษณ์ คืน [(ticker, name, sector_en, sub)]"""
    for t in tables:
        cols = {str(c).strip(): c for c in t.columns}
        sym = cols.get("Ticker") or cols.get("Symbol")
        com = cols.get("Company") or cols.get("Security")
        if sym is not None and com is not None and len(t) >= 50:
            sec = cols.get("GICS Sector"); sub = cols.get("GICS Sub-Industry")
            return [(_clean(r[sym]), str(r[com]), str(r[sec]) if sec is not None else "", str(r[sub]) if sub is not None else "")
                    for _, r in t.iterrows()]
    return None

def nasdaq100_list():
    for url in ("https://en.wikipedia.org/wiki/Nasdaq-100", "https://www.slickcharts.com/nasdaq100"):
        try:
            rows = _rows_from_tables(wiki_tables(url))
            if rows and len(rows) >= 80:
                return rows
            print("ตารางจาก", url, "ไม่ตรงรูปแบบ")
        except Exception as e:
            print("ดึง Nasdaq-100 จาก", url, "ไม่ได้:", e)
    print("ใช้รายชื่อ Nasdaq-100 สำรอง")
    return [(t, t, "", "") for t in NASDAQ100_FALLBACK]

def auto_themes(sub):
    return [th for key, th in THEME_RULES if key.lower() in (sub or "").lower()]

def build_stocks(old, uni):
    by = {d["t"]: d for d in old}
    if not uni:
        print("ใช้รายชื่อเดิมต่อ (ดึงรายชื่อใหม่ไม่ได้)")
        return old
    out = []
    for t, u in uni.items():
        d = by.get(t) or {"t": t, "n": u["n"], "sec": SECTOR_TH.get(u["sec_en"], u["sec_en"] or "อื่นๆ"), "th": [], "fl": [], **{k: None for k in FIELDS}}
        d["th"] = [x for x in d.get("th", []) if x not in IDX_TAGS]
        for th in auto_themes(u["sub"]):
            if th not in d["th"]: d["th"].append(th)
        d["th"] += sorted(u["idx"])
        d.setdefault("fl", [])
        out.append(d)
    return out

# ---------- ตัวเลข ----------
def ttm_growth(tk):
    try:
        row = tk.quarterly_income_stmt.loc["Total Revenue"].dropna().sort_index(ascending=False)
        if len(row) >= 8:
            cur, prev = row.iloc[:4].sum(), row.iloc[4:8].sum()
            if prev > 0: return round((cur / prev - 1) * 100, 2)
    except Exception:
        pass
    return None

def fetch(sym, tk_cls):
    tk = tk_cls(sym.replace(".", "-"))
    i = tk.info or {}
    px = num(i.get("currentPrice") or i.get("regularMarketPrice"))
    if px is None: return None
    rate = num(i.get("dividendRate")); de = num(i.get("debtToEquity"))
    g = ttm_growth(tk)
    if g is None: g = pct(i.get("revenueGrowth"))
    return dict(
        px=round(px, 2), mc=b(i.get("marketCap")), ev=b(i.get("enterpriseValue")),
        pe=num(i.get("trailingPE")), fpe=num(i.get("forwardPE")),
        peg=num(i.get("trailingPegRatio") or i.get("pegRatio")),
        ps=num(i.get("priceToSalesTrailing12Months")), eve=num(i.get("enterpriseToEbitda")),
        gm=pct(i.get("grossMargins")), om=pct(i.get("operatingMargins")), nm=pct(i.get("profitMargins")),
        rev=b(i.get("totalRevenue")), gp=b(i.get("grossProfits")), fcf=b(i.get("freeCashflow")),
        div=round(rate / px * 100, 2) if rate else None,
        roe=pct(i.get("returnOnEquity")), de=None if de is None else round(de / 100, 2), g=g,
        _sector=i.get("sector"), _industry=i.get("industry"),
    )


# ---------- ราคาย้อนหลัง + EMA ----------
def write_history(stocks, yf_mod):
    """ดึงราคารายวัน 2 ปีเป็นชุดๆ ละ 100 ตัว คำนวณ EMA แล้วเขียน history/<TICKER>.json (ไม่ commit เข้า git)
    คืน (% เปลี่ยนแปลงวันล่าสุด, สถานะ ICT) แยกตาม ticker"""
    import pandas as pd
    os.makedirs(HIST_DIR, exist_ok=True)
    chg, ictf, techf, done = {}, {}, {}, 0
    ys = {d["t"]: d["t"].replace(".", "-") for d in stocks}
    items = list(ys.items())
    for i in range(0, len(items), 100):
        chunk = items[i:i + 100]
        try:
            df = yf_mod.download([y for _, y in chunk], period="2y", interval="1d", auto_adjust=False, actions=True,
                                 group_by="ticker", threads=True, progress=False)
        except Exception as e:
            print("ดึงราคาย้อนหลังชุดที่", i // 100 + 1, "ไม่ได้:", e); continue
        for t, y in chunk:
            try:
                sub = df[y] if isinstance(df.columns, pd.MultiIndex) else df
                sub = sub.dropna(subset=["Open", "High", "Low", "Close"])
                if len(sub) < 30: continue
                c = sub["Close"].astype(float)
                emas = {s_: c.ewm(span=s_, adjust=False).mean() for s_ in EMA_SPANS}
                tail = sub.tail(KEEP_BARS)
                r2 = lambda ser: [round(float(x), 2) for x in ser]
                rec = {"t": t, "d": [x.strftime("%Y-%m-%d") for x in tail.index],
                       "o": r2(tail["Open"]), "h": r2(tail["High"]), "l": r2(tail["Low"]), "c": r2(tail["Close"]),
                       "v": [int(x) if x == x else 0 for x in tail["Volume"]],
                       "e": {str(k): r2(v.tail(KEEP_BARS)) for k, v in emas.items()},
                       # ราคาปิด 2 ปี (ใช้กับพอร์ต/ถ้าซื้อตอนนั้น) + ปันผลที่จ่ายจริง [วันขึ้น XD, ดอลลาร์ต่อหุ้น]
                       "ld": [x.strftime("%Y-%m-%d") for x in sub.index], "lc": r2(c)}
                try:
                    if "Dividends" in sub.columns:
                        dv = sub["Dividends"].fillna(0)
                        rec["dv"] = [[x.strftime("%Y-%m-%d"), round(float(v), 4)] for x, v in dv.items() if v > 0]
                except Exception:
                    pass
                with open(os.path.join(HIST_DIR, t.replace(".", "-") + ".json"), "w", encoding="utf-8") as f:
                    json.dump(rec, f, separators=(",", ":"))
                try:
                    cc = list(c)
                    e50, e200 = float(emas[50].iloc[-1]), float(emas[200].iloc[-1])
                    tech = {"r5": round((cc[-1] / cc[-6] - 1) * 100, 2) if len(cc) > 6 else None,   # 5 วันทำการ (หนังสือพิมพ์รายสัปดาห์)
                            "r1m": round((cc[-1] / cc[-22] - 1) * 100, 2) if len(cc) > 22 else None,
                            "r3m": round((cc[-1] / cc[-64] - 1) * 100, 2) if len(cc) > 64 else None,
                            "a200": int(cc[-1] > e200), "a50": int(cc[-1] > e50), "gx": int(e50 > e200) if len(cc) >= 200 else None}
                    vp = ict.volume_profile(rec["h"], rec["l"], rec["v"])
                    if vp:
                        tech.update(vp); tech["dpoc"] = round((cc[-1] / vp["poc"] - 1) * 100, 2)
                    techf[t] = tech
                except Exception:
                    pass
                try:
                    ictf[t] = ict.flags(r2(tail["Open"]), r2(tail["High"]), r2(tail["Low"]), r2(tail["Close"]))
                except Exception:
                    pass
                CLOSES[t] = ([x.strftime("%Y-%m-%d") for x in sub.index[-40:]], [float(x) for x in c.iloc[-40:]])
                pl = pxlog.merge(t, pxlog.pairs(c.iloc[-6:]))   # เติมวันที่ Yahoo ส่งมาไม่ครบ
                if len(pl) >= 2:
                    chg[t] = round((pl[-1][1] / pl[-2][1] - 1) * 100, 2)
                done += 1
            except Exception:
                continue
    try:
        m = yf_mod.download("SPY", period="2y", interval="1d", auto_adjust=False, progress=False)
        mc = m["Close"]
        if hasattr(mc, "columns"): mc = mc.iloc[:, 0]
        mc = mc.dropna()
        CLOSES["^MKT"] = ([x.strftime("%Y-%m-%d") for x in mc.index[-40:]], [float(x) for x in mc.iloc[-40:]])
        with open(os.path.join(HIST_DIR, "_SPY.json"), "w", encoding="utf-8") as f:  # ใช้เทียบพอร์ตกับตลาด
            json.dump({"t": "SPY", "d": [x.strftime("%Y-%m-%d") for x in mc.index], "c": [round(float(x), 2) for x in mc]}, f, separators=(",", ":"))
    except Exception as e:
        print("ดึง SPY ไม่ได้:", e)
    print(f"บันทึกราคาย้อนหลัง {done}/{len(items)} ตัว")
    return chg, ictf, techf

def safe_fetch(sym, tk_cls):
    for attempt in range(2):
        try:
            r = fetch(sym, tk_cls)
            if r: return r
        except Exception:
            pass
        time.sleep(1.5)
    return None

def main(tk_cls=None, universe=None, workers=WORKERS, yf_mod=None):
    if tk_cls is None:
        import yfinance as yf; tk_cls = yf.Ticker; yf_mod = yf_mod or yf
    src = OUT if os.path.exists(OUT) else SEED
    old = json.load(open(src, encoding="utf-8"))
    old = old["stocks"] if isinstance(old, dict) else old
    stocks = build_stocks(old, universe if universe is not None else load_universe())
    with ThreadPoolExecutor(max_workers=workers) as ex:
        results = list(ex.map(lambda d: safe_fetch(d["t"], tk_cls), stocks))
    ok, kept = 0, []
    for d, new in zip(stocks, results):
        if not new:
            kept.append(d["t"]); continue
        if d.get("px") and abs(new["px"] / d["px"] - 1) > MAX_PX_MOVE:
            kept.append(d["t"] + "(ราคาเปลี่ยนผิดปกติ)"); continue
        sec_y, ind_y = new.pop("_sector", None), new.pop("_industry", None)
        if d.get("sec") in (None, "", "อื่นๆ") and sec_y:
            d["sec"] = YAHOO_SECTOR_TH.get(sec_y, "อื่นๆ")
        for th in auto_themes(ind_y):
            if th not in d["th"]: d["th"].insert(0, th)
        for k, v in new.items():
            if v is not None or k == "div":
                d[k] = v
        d.pop("noscore", None)
        d["fl"] = [x for x in d.get("fl", []) if not x.startswith("รายได้ 12 เดือน") and "ไม่สอดคล้อง" not in x]
        ok += 1
    # ตัวที่ไม่เคยได้ข้อมูลเลย (ไม่มีราคา) ตัดออก ไม่ให้เป็นแถวว่างในตาราง
    stocks = [d for d in stocks if d.get("px") is not None]
    if yf_mod is not None:
        try:
            chg, ictf, techf = write_history(stocks, yf_mod)
            for d in stocks:
                d["chg"] = chg.get(d["t"])
                d["ict"] = ictf.get(d["t"])
                d["tech"] = techf.get(d["t"])
        except Exception as e:
            print("ข้ามราคาย้อนหลัง:", e)
    if os.environ.get("SKIP_NEWS") != "1":
        try:
            nw = newsmod.write_news(stocks, tk_cls, NEWS_DIR, workers=workers, closes=CLOSES)
            for d in stocks:
                d["nw"] = (nw.get(d["t"]) or {}).get("last")
                d["nwx"] = (nw.get(d["t"]) or {}).get("big")
        except Exception as e:
            print("ข้ามข่าว:", e)
    mac = None
    if yf_mod is not None and os.environ.get("SKIP_NEWS") != "1":
        try: mac = macromod.build(yf_mod, tk_cls)
        except Exception as e: print("ข้ามภาพรวมมหภาค:", e)
    print(f"สำเร็จ {ok}/{len(results)}; คงค่าเดิมหรือข้าม {len(kept)} ตัว; แสดง {len(stocks)} ตัว")
    if ok < MIN_OK_RATIO * len(results):
        print("ดึงสำเร็จน้อยเกินไป ไม่เขียนทับ data.json"); sys.exit(1)
    pxlog.save()
    pxd, _ = pxlog.health(stocks)
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    # สมาชิกใหม่/ออกจากดัชนี: เทียบรายชื่อกับ data.json รอบก่อน เก็บย้อนหลัง 45 วัน (ใช้ทำขบวนต้อนรับ/งานอำลาในเมือง)
    idx = []
    try:
        old = json.load(open(OUT, encoding="utf-8"))
        idx = [x for x in old.get("idx", []) if (now.date() - datetime.date.fromisoformat(x["d"])).days <= 45]
        ot = {d["t"]: d for d in old.get("stocks", [])}
        nt = {d["t"]: d for d in stocks}
        if len(ot) > 300 and len(nt) > 300:   # กันกรณีดึงข้อมูลพลาดทั้งชุด
            today = now.date().isoformat()
            for t in sorted(set(nt) - set(ot)):
                idx.append({"t": t, "n": nt[t].get("n", t), "a": "in", "d": today})
            for t in sorted(set(ot) - set(nt)):
                idx.append({"t": t, "n": ot[t].get("n", t), "a": "out", "d": today})
    except Exception as e:
        print("ข้ามการเทียบสมาชิกดัชนี:", e)
    json.dump({"pxd": pxd, "updated_at": now.isoformat(timespec="minutes"), "ok": ok, "kept": kept, "macro": mac, "idx": idx[-60:], "stocks": stocks},
              open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__":
    main()
