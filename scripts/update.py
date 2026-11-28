"""ดึงข้อมูลหุ้นจาก Yahoo Finance (ผ่าน yfinance) แล้วเขียน data.json
ตัวไหนดึงไม่ได้ จะคงค่าเดิมจาก data.json (หรือ data/seed.json ครั้งแรก)"""
import json, os, sys, datetime, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data.json")
SEED = os.path.join(ROOT, "data", "seed.json")
MIN_OK = 40            # ดึงสำเร็จน้อยกว่านี้ = ไม่เขียนทับ
MAX_PX_MOVE = 0.35     # ราคาเปลี่ยนเกินนี้ในรอบเดียว = ถือว่าผิดปกติ คงค่าเดิม

def num(x):
    try:
        if x is None: return None
        x = float(x)
        return None if x != x else x
    except Exception:
        return None

def b(x):  # ดอลลาร์ -> พันล้านดอลลาร์
    x = num(x); return None if x is None else round(x / 1e9, 3)

def pct(x):
    x = num(x); return None if x is None else round(x * 100, 2)

def ttm_growth(tk):
    """โตรายได้ 12 เดือนล่าสุด เทียบ 12 เดือนก่อนหน้า (ต้องมี 8 ไตรมาส) ถ้าไม่พอคืน None"""
    try:
        q = tk.quarterly_income_stmt
        row = q.loc["Total Revenue"].dropna().sort_index(ascending=False)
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
    rate = num(i.get("dividendRate"))
    de = num(i.get("debtToEquity"))
    g = ttm_growth(tk)
    if g is None: g = pct(i.get("revenueGrowth"))  # ถ้า 8 ไตรมาสไม่ครบ ใช้โตของไตรมาสล่าสุดแทน
    return dict(
        px=round(px, 2), mc=b(i.get("marketCap")), ev=b(i.get("enterpriseValue")),
        pe=num(i.get("trailingPE")), fpe=num(i.get("forwardPE")),
        peg=num(i.get("trailingPegRatio") or i.get("pegRatio")),
        ps=num(i.get("priceToSalesTrailing12Months")), eve=num(i.get("enterpriseToEbitda")),
        gm=pct(i.get("grossMargins")), om=pct(i.get("operatingMargins")), nm=pct(i.get("profitMargins")),
        rev=b(i.get("totalRevenue")), gp=b(i.get("grossProfits")), fcf=b(i.get("freeCashflow")),
        div=round(rate / px * 100, 2) if rate else None,
        roe=pct(i.get("returnOnEquity")), de=None if de is None else round(de / 100, 2), g=g,
    )

def main(tk_cls=None):
    if tk_cls is None:
        import yfinance as yf; tk_cls = yf.Ticker
    src = OUT if os.path.exists(OUT) else SEED
    old = json.load(open(src, encoding="utf-8"))
    stocks = old["stocks"] if isinstance(old, dict) else old
    ok, kept = 0, []
    for d in stocks:
        try:
            new = fetch(d["t"], tk_cls)
        except Exception as e:
            new = None
        time.sleep(0.5)
        if not new:
            kept.append(d["t"]); continue
        if d.get("px") and abs(new["px"] / d["px"] - 1) > MAX_PX_MOVE:
            kept.append(d["t"] + "(ราคาเปลี่ยนผิดปกติ)"); continue
        for k, v in new.items():
            if v is not None or k in ("div",):   # ปันผลเป็น None = ไม่จ่าย ให้เขียนทับได้
                d[k] = v
        d.pop("noscore", None)
        d["fl"] = [x for x in d.get("fl", []) if not x.startswith("รายได้ 12 เดือน") and "ไม่สอดคล้อง" not in x]
        ok += 1
    print(f"สำเร็จ {ok}/{len(stocks)}; คงค่าเดิม: {', '.join(kept) or '-'}")
    if ok < MIN_OK:
        print("ดึงสำเร็จน้อยเกินไป ไม่เขียนทับ data.json"); sys.exit(1)
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    json.dump({"updated_at": now.isoformat(timespec="minutes"), "ok": ok, "kept": kept, "stocks": stocks},
              open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__":
    main()
