"""รอบเบาระหว่างตลาดเปิด (ทุกชั่วโมง): อัปเดตราคาล่าสุด + ข่าว + ภาพรวมมหภาค
ไม่ดึงงบ/ราคาย้อนหลัง 2 ปี (ทำในรอบใหญ่ตอนเช้า) · ราคาย้อนหลังมาจากแคชของรอบใหญ่
"""
import json, os, sys, glob, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import news as newsmod
import macro as macromod
import pxlog

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data.json")
HIST = os.path.join(ROOT, "history")
NEWS_DIR = os.path.join(ROOT, "news")
MAX_PX_MOVE = 0.35


def scale(d, px):
    """ราคาเปลี่ยน → P/E, มูลค่าบริษัท ฯลฯ ต้องเปลี่ยนตาม (งบยังเป็นชุดเดิมจากรอบใหญ่)"""
    old = d.get("px")
    if not old or px <= 0:
        return
    k = px / old
    mc, ev = d.get("mc"), d.get("ev")
    if mc and ev:
        new_ev = ev + mc * (k - 1)
        if d.get("eve") and ev > 0 and new_ev > 0:
            d["eve"] = round(d["eve"] * new_ev / ev, 3)
        d["ev"] = round(new_ev, 3)
    for f in ("mc", "pe", "fpe", "peg", "ps"):
        if d.get(f) is not None:
            d[f] = round(d[f] * k, 4)


def main():
    import yfinance as yf
    D = json.load(open(OUT, encoding="utf-8"))
    stocks = D["stocks"]
    sym = {d["t"]: d["t"].replace(".", "-") for d in stocks}
    # 1) ราคาล่าสุดทั้งชุดในคำขอเดียว (แท่งรายวันของวันนี้อัปเดตระหว่างตลาดเปิด)
    ok = 0
    try:
        df = yf.download(list(sym.values()), period="5d", interval="1d", group_by="ticker", threads=True, progress=False, auto_adjust=False)
        for d in stocks:
            try:
                c = pxlog.merge(d["t"], pxlog.pairs(df[sym[d["t"]]]["Close"]))   # เติมวันที่ Yahoo ส่งมาไม่ครบ
                if len(c) < 2:
                    continue
                px, prev = c[-1][1], c[-2][1]
                if d.get("px") and abs(px / d["px"] - 1) > MAX_PX_MOVE:
                    continue
                scale(d, px)
                d["px"] = round(px, 2)
                d["chg"] = round((px / prev - 1) * 100, 2)
                ok += 1
            except Exception:
                pass
    except Exception as e:
        print("ดึงราคาไม่สำเร็จ:", e)
    print("ราคาอัปเดต", ok, "/", len(stocks))
    # 2) ราคาปิด 40 วัน (จากแคชราคาย้อนหลัง) ไว้วัดผลกระทบของข่าว
    closes = {}
    for f in glob.glob(os.path.join(HIST, "*.json")):
        try:
            h = json.load(open(f))
            closes[h["t"]] = (h["d"][-40:], h["c"][-40:])
        except Exception:
            pass
    if "SPY" in closes:
        closes["^MKT"] = closes["SPY"]
    # 3) ข่าว
    try:
        nw = newsmod.write_news(stocks, yf.Ticker, NEWS_DIR, workers=6, closes=closes)
        for d in stocks:
            d["nw"] = (nw.get(d["t"]) or {}).get("last") or d.get("nw")
            d["nwx"] = (nw.get(d["t"]) or {}).get("big") or d.get("nwx")
    except Exception as e:
        print("ข้ามข่าว:", e)
    # 4) ภาพรวมมหภาค
    try:
        D["macro"] = macromod.build(yf, yf.Ticker) or D.get("macro")
    except Exception as e:
        print("ข้ามมหภาค:", e)
    if ok < 0.5 * len(stocks):
        print("ราคาได้น้อยเกินไป คงราคาเดิม (ข่าว/มหภาคยังอัปเดต)")
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    D["updated_at"] = now.isoformat(timespec="minutes")
    pxlog.save()
    D["pxd"], _ = pxlog.health(stocks)
    D["live"] = 1
    json.dump(D, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
