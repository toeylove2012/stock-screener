"""ดึงข่าวล่าสุดต่อหุ้นจาก Yahoo (ผ่าน yfinance) เก็บเฉพาะหัวข้อ แหล่งข่าว ลิงก์ และเวลา
ไฟล์ข่าวไม่เก็บใน repo แต่ส่งขึ้นเว็บพร้อมกับกราฟ (เหมือนโฟลเดอร์ history)"""
import json, os, time, datetime
from concurrent.futures import ThreadPoolExecutor

KEEP = 8          # จำนวนข่าวต่อหุ้นที่เก็บ
MAX_AGE_D = 14    # ไม่เอาข่าวเก่ากว่า 14 วัน


def _ts(v):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return int(v)
    try:
        return int(datetime.datetime.fromisoformat(str(v).replace("Z", "+00:00")).timestamp())
    except Exception:
        return None


def parse(items):
    """รองรับทั้งรูปแบบใหม่ (มี content) และรูปแบบเก่าของ yfinance"""
    out, seen = [], set()
    for it in items or []:
        c = it.get("content") if isinstance(it, dict) and isinstance(it.get("content"), dict) else it
        if not isinstance(c, dict):
            continue
        title = (c.get("title") or "").strip()
        if not title or title in seen:
            continue
        prov = c.get("provider") or {}
        pub = (prov.get("displayName") if isinstance(prov, dict) else None) or c.get("publisher") or ""
        url = ((c.get("clickThroughUrl") or {}).get("url") if isinstance(c.get("clickThroughUrl"), dict) else None) \
              or ((c.get("canonicalUrl") or {}).get("url") if isinstance(c.get("canonicalUrl"), dict) else None) \
              or c.get("link") or ""
        ts = _ts(c.get("pubDate") or c.get("displayTime") or c.get("providerPublishTime"))
        if not url.startswith("http"):
            continue
        seen.add(title)
        out.append({"t": title[:220], "p": str(pub)[:60], "u": url, "ts": ts})
    out.sort(key=lambda x: x["ts"] or 0, reverse=True)
    return out


def fetch_one(t, tk_cls):
    for attempt in range(2):
        try:
            tk = tk_cls(t)
            items = tk.get_news(count=12) if hasattr(tk, "get_news") else tk.news
            return parse(items)
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return None


def write_news(stocks, tk_cls, out_dir, workers=4, now=None):
    """เขียน news/<T>.json และคืน dict ticker -> สรุปข่าวล่าสุด สำหรับใส่ใน data.json"""
    os.makedirs(out_dir, exist_ok=True)
    now = now or time.time()
    tick = [d["t"] for d in stocks]
    with ThreadPoolExecutor(max_workers=workers) as ex:
        res = list(ex.map(lambda t: fetch_one(t, tk_cls), tick))
    summ, ok = {}, 0
    for t, items in zip(tick, res):
        if items is None:
            continue
        ok += 1
        items = [x for x in items if not x["ts"] or now - x["ts"] <= MAX_AGE_D * 86400][:KEEP]
        with open(os.path.join(out_dir, t.replace(".", "-") + ".json"), "w", encoding="utf-8") as f:
            json.dump(items, f, ensure_ascii=False, separators=(",", ":"))
        if items:
            n24 = sum(1 for x in items if x["ts"] and now - x["ts"] <= 86400)
            summ[t] = {"t": items[0]["t"], "p": items[0]["p"], "u": items[0]["u"], "ts": items[0]["ts"], "n24": n24}
    print(f"ข่าว: ดึงสำเร็จ {ok}/{len(tick)} ตัว, มีข่าว {len(summ)} ตัว")
    return summ
