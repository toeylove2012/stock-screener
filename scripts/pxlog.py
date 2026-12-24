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
