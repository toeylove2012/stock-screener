"""สมุดราคาปิด 4 วันล่าสุด (data/pxlog.json) กันราคาย้อนวัน
Yahoo มักส่งแท่งรายวันไม่ครบหลังตลาดปิด (วันล่าสุดหรือวันก่อนหน้าหายไปชั่วคราว) เดิมเราหยิบ 2 แท่งท้ายที่เหลือ
ราคาจึงถอยกลับไปเป็นของเมื่อวาน และ % วันนี้ผิด · ที่นี่จำราคาที่เคยเห็นไว้ แล้วเติมวันที่หายให้
"""
import json, os

PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "pxlog.json")
KEEP, JUMP = 4, 0.35
LOG = None


def load(path=PATH):
    global LOG
    try:
        with open(path, encoding="utf-8") as f:
            LOG = json.load(f)
    except Exception:
        LOG = {}
    return LOG


def save(path=PATH):
    if LOG:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(LOG, f, separators=(",", ":"), sort_keys=True)


def pairs(series):
    """pandas Series ราคาปิด (ดัชนีเป็นวันที่) → [(วันที่, ราคา)]"""
    return [(x.strftime("%Y-%m-%d"), float(v)) for x, v in series.items() if v == v and v > 0]


def merge(key, rows):
    """รวมแท่งจาก Yahoo กับที่จำไว้ → [(วันที่, ราคา)] เรียงวันที่ (ค่าจาก Yahoo ชนะถ้าวันซ้ำ)"""
    if LOG is None:
        load()
    rows, mem = dict(rows), dict(LOG.get(key, {}))
    if rows:   # แตกหุ้น: ราคาที่จำไว้คนละฐานกับของใหม่ ทิ้งที่จำไว้
        ref = rows[max(rows)]
        mem = {d: v for d, v in mem.items() if abs(ref / v - 1) <= JUMP}
        lo = min(rows)
        mem = {d: v for d, v in mem.items() if d >= lo}
    allr = sorted({**mem, **rows}.items())
    if allr:
        LOG[key] = {d: round(v, 4) for d, v in allr[-KEEP:]}
    return allr


def health(stocks):
    """ตรวจทั้งชุดหลังดึงเสร็จ → (วันของราคา, รายชื่อที่ราคายังเป็นของวันก่อน) · ติดป้าย old ให้ตัวที่ค้าง"""
    last = {d["t"]: max(LOG[d["t"]]) for d in stocks if (LOG or {}).get(d["t"])}
    if not last:
        return None, []
    n = {}
    for v in last.values():
        n[v] = n.get(v, 0) + 1
    day = max(n, key=lambda k: (n[k], k))
    idx = (LOG or {}).get("^spx")
    if idx:
        day = max(day, max(idx))   # ดัชนีไปวันใหม่แล้วแต่หุ้นยังไม่ไป = หุ้นค้างทั้งชุด
    old = sorted(t for t, v in last.items() if v < day)
    for d in stocks:
        d.pop("old", None)
        if d["t"] in old:
            d["old"] = 1
    odd = [d["t"] for d in stocks if abs(d.get("chg") or 0) > 25]
    print(f"ตรวจราคา: วันที่ {day} · ค้าง {len(old)} ตัว · ขยับเกิน 25% {odd or 'ไม่มี'}")
    if len(old) > 0.05 * len(stocks):
        print(f"::warning title=ราคาค้าง::{len(old)} ตัวยังเป็นราคาก่อนวันที่ {day}: {' '.join(old[:15])}")
    return day, old
