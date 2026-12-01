"""ดึงวันประกาศงบ / วันขึ้นเครื่องหมายปันผล (XD) / วันจ่ายปันผล ที่กำลังจะมาถึงของทุกหุ้น → events.json
ใช้ในหน้าพอร์ต (ปฏิทินพอร์ต + จดหมายวันเงินเดือน) ถ้าดึงตัวไหนไม่ได้จะใช้ค่าเดิมจากรอบก่อน"""
import json, os, datetime
from concurrent.futures import ThreadPoolExecutor
import yfinance as yf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "events.json")


def ds(x):
    try:
        if isinstance(x, (list, tuple)):
            x = x[0] if x else None
        if x is None:
            return None
        if isinstance(x, datetime.datetime):
            x = x.date()
        return x.isoformat() if isinstance(x, datetime.date) else None
    except Exception:
        return None


def one(t):
    try:
        c = yf.Ticker(t.replace(".", "-")).calendar or {}
        r = {"e": ds(c.get("Earnings Date")), "xd": ds(c.get("Ex-Dividend Date")), "pay": ds(c.get("Dividend Date"))}
        return t, {k: v for k, v in r.items() if v}
    except Exception:
        return t, None


def main():
    data = json.load(open(os.path.join(ROOT, "data.json"), encoding="utf-8"))
    ts = [s["t"] for s in data["stocks"]]
    try:
        old = json.load(open(OUT, encoding="utf-8")).get("ev", {})
    except Exception:
        old = {}
    ev, ok = {}, 0
    with ThreadPoolExecutor(12) as ex:
        for t, r in ex.map(one, ts):
            if r is None:
                if t in old:
                    ev[t] = old[t]
                continue
            ok += 1
            if r:
                ev[t] = r
    today = datetime.date.today().isoformat()
    json.dump({"updated_at": today, "ev": ev}, open(OUT, "w", encoding="utf-8"), separators=(",", ":"))
    print(f"ปฏิทินบริษัท: ดึงได้ {ok}/{len(ts)} ตัว มีข้อมูล {len(ev)} ตัว")


if __name__ == "__main__":
    main()
