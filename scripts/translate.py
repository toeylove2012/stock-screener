"""แปลพาดหัวข่าวอังกฤษ -> ไทย แบบฟรี (Google แปลภาษา ช่องทางสาธารณะ ไม่ต้องมีคีย์)
- จำคำแปลไว้ใน data/tr_th.json พาดหัวเดิมไม่แปลซ้ำ (วันหนึ่งแปลจริงแค่ข่าวใหม่)
- ส่งทีละหลายพาดหัวในคำขอเดียว · ถ้าแปลไม่ได้ (ถูกบล็อก/เน็ตล่ม) ก็ข้ามไป หน้าเว็บจะแสดงภาษาอังกฤษเหมือนเดิม
- ช่องทางนี้ไม่ใช่ API ทางการของ Google จึงอาจหยุดทำงานได้ทุกเมื่อ"""
import json, os, time, urllib.parse, urllib.request, urllib.error, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "data", "tr_th.json")
URL = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=th&dt=t"
KEEP_DAYS = 21          # ลบคำแปลที่ไม่ได้ใช้เกิน 21 วัน (ข่าวเก่าเกินที่เว็บเก็บแล้ว)
MAX_NEW = 1200          # แปลใหม่ไม่เกินรอบละเท่านี้ (ข่าวใหม่จริงต่อวันมีไม่กี่ร้อย ที่เหลือทยอยแปลรอบถัดไป)
_cache = None


def _load():
    global _cache
    if _cache is None:
        try:
            with open(CACHE, encoding="utf-8") as f: _cache = json.load(f)
        except Exception: _cache = {}
    return _cache


def save():
    c = _load(); today = datetime.date.today()
    keep = {k: v for k, v in c.items() if (today - datetime.date.fromisoformat(v[1])).days <= KEEP_DAYS}
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    with open(CACHE, "w", encoding="utf-8") as f: json.dump(keep, f, ensure_ascii=False, separators=(",", ":"))
    print(f"คำแปลในแคช: {len(keep)} รายการ")


def _call(text):
    data = urllib.parse.urlencode({"q": text}).encode()
    req = urllib.request.Request(URL, data=data, headers={"User-Agent": "Mozilla/5.0", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"})
    with urllib.request.urlopen(req, timeout=20) as r:
        j = json.loads(r.read().decode("utf-8"))
    return "".join(seg[0] for seg in j[0] if seg and seg[0])


def translate(titles):
    """คืน dict ข้อความอังกฤษ -> ไทย (เฉพาะที่แปลได้)"""
    c = _load(); today = datetime.date.today().isoformat(); out = {}
    todo = []
    for t in dict.fromkeys(x.strip() for x in titles if x and x.strip()):
        if t in c: c[t][1] = today; out[t] = c[t][0]
        else: todo.append(t)
    todo = todo[:MAX_NEW]; done = fail = 0
    i = 0
    while i < len(todo):
        batch = []; size = 0
        while i < len(todo) and len(batch) < 25 and size + len(todo[i]) < 1800:
            batch.append(todo[i].replace("\n", " ")); size += len(todo[i]) + 1; i += 1
        try:
            try: res = _call("\n".join(batch)).split("\n")
            except urllib.error.HTTPError as e:
                if e.code != 429: raise
                print("ถูกจำกัดความถี่ รอ 30 วินาที"); time.sleep(30); res = _call("\n".join(batch)).split("\n")
            if len(res) != len(batch):   # แยกบรรทัดไม่ตรง: แปลทีละข้อ
                res = [_call(b) for b in batch]
            fail = 0
            for en, th in zip(batch, res):
                th = th.strip()
                if th: c[en] = [th, today]; out[en] = th; done += 1
        except Exception as e:
            fail += 1; print("แปลไม่สำเร็จ:", str(e)[:120])
            if fail >= 3: print("หยุดแปลรอบนี้ (ผิดพลาดติดกัน)"); break
        time.sleep(1.2)
    print(f"แปลข่าว: ใหม่ {done} · จากแคช {len(out) - done} · ค้าง {len(todo) - done}")
    return out
