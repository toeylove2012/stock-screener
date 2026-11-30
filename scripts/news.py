"""ดึงข่าวล่าสุดต่อหุ้นจาก Yahoo (ผ่าน yfinance) เก็บเฉพาะหัวข้อ แหล่งข่าว ลิงก์ และเวลา
ไฟล์ข่าวไม่เก็บใน repo แต่ส่งขึ้นเว็บพร้อมกับกราฟ (เหมือนโฟลเดอร์ history)"""
import json, os, re, time, datetime
try:
    from zoneinfo import ZoneInfo
    ET = ZoneInfo("America/New_York")
except Exception:
    ET = datetime.timezone(datetime.timedelta(hours=-5))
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


# ประเภทข่าวจากคำในหัวข้อ (ตามลำดับความสำคัญ) — ใช้ทำป้ายและบทพูดภาษาไทย
TOPICS = [
    ("earn", r"\b(earnings|results|quarter(ly)?|Q[1-4]\b|EPS|revenue|profit|sales)\b"),
    ("guide", r"\b(guidance|outlook|forecast)\b"),
    ("rate", r"\b(upgrade[sd]?|downgrade[sd]?|price target|rating|overweight|underweight|outperform)\b"),
    ("legal", r"\b(lawsuit|sue[sd]?|probe|investigat\w*|SEC|DOJ|antitrust|settle\w*|fine[sd]?|court|regulator\w*)\b"),
    ("deal", r"\b(acquir\w*|acquisition|merger|merge|buyout|takeover|deal|stake)\b"),
    ("exec", r"\b(CEO|CFO|chief executive|executive|steps down|resign\w*|appoint\w*|succession|chairman)\b"),
    ("cash", r"\b(dividend|buyback|repurchase|split)\b"),
    ("china", r"\b(China|Chinese|tariff\w*|export control\w*|trade war)\b"),
    ("drug", r"\b(FDA|trial|approval|drug|vaccine|phase)\b"),
    ("ai", r"\b(AI|artificial intelligence|chip\w*|data center\w*|GPU)\b"),
    ("jobs", r"\b(layoff\w*|job cuts|restructur\w*)\b"),
    ("prod", r"\b(launch\w*|unveil\w*|recall\w*|release\w*|product)\b"),
]
TOPIC_RE = [(k, re.compile(p, re.I)) for k, p in TOPICS]


def topic(title):
    for k, rx in TOPIC_RE:
        if rx.search(title):
            return k
    return "gen"


def impact(ts, closes):
    """% เปลี่ยนแปลงของราคาปิดในวันที่ตลาดได้รับข่าว (ข่าวหลัง 16:00 ET นับเป็นวันทำการถัดไป)
    คืน (%, วันที่) หรือ (None, None) ถ้ายังไม่มีวันซื้อขายหลังข่าว"""
    if not ts or not closes:
        return None, None
    dates, cl = closes
    dt = datetime.datetime.fromtimestamp(ts, ET)
    day = dt.strftime("%Y-%m-%d")
    after_close = dt.hour >= 16
    for i, d in enumerate(dates):
        if d > day or (d == day and not after_close):
            if i == 0:
                return None, None
            return round((cl[i] / cl[i - 1] - 1) * 100, 2), d
    return None, None


def fetch_one(t, tk_cls):
    for attempt in range(2):
        try:
            tk = tk_cls(t)
            items = tk.get_news(count=12) if hasattr(tk, "get_news") else tk.news
            return parse(items)
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return None


def write_news(stocks, tk_cls, out_dir, workers=4, now=None, closes=None):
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
        closes = closes or {}
        for x in items:
            x["tp"] = topic(x["t"])
            imp, day = impact(x["ts"], closes.get(t))
            if imp is not None:
                mk, _ = impact(x["ts"], closes.get("^MKT"))
                x["imp"], x["day"], x["mk"] = imp, day, mk
        with open(os.path.join(out_dir, t.replace(".", "-") + ".json"), "w", encoding="utf-8") as f:
            json.dump(items, f, ensure_ascii=False, separators=(",", ":"))
        if items:
            n24 = sum(1 for x in items if x["ts"] and now - x["ts"] <= 86400)
            pick = lambda x: {k: x[k] for k in ("t", "p", "u", "ts", "tp", "imp", "mk", "day") if k in x}
            last = dict(pick(items[0]), n24=n24)
            rec = [x for x in items if x.get("imp") is not None and x["ts"] and now - x["ts"] <= 5 * 86400]
            big = max(rec, key=lambda x: abs(x["imp"] - (x.get("mk") or 0)), default=None)
            summ[t] = {"last": last, "big": pick(big) if big and abs(big["imp"]) >= 2 else None}
    print(f"ข่าว: ดึงสำเร็จ {ok}/{len(tick)} ตัว, มีข่าว {len(summ)} ตัว")
    return summ
