"""สร้างหน้า HTML แบบ static ของหุ้นแต่ละตัว + หน้ารวม + sitemap.xml เพื่อให้ Google อ่านได้โดยไม่ต้องรัน JavaScript

- อ่าน data.json และ data/levels.json (ข้อมูลจริงจากรอบอัปเดต) แล้วเขียนลงโฟลเดอร์ OUT (ค่าเริ่มต้น _site)
- ข้อความทั้งหมดเป็น "ข้อมูลกราฟ/ระดับอ้างอิง" ห้ามใช้คำว่า ควรซื้อ/ควรขาย/จุดเข้า/ราคาเป้าหมาย
- ไม่ commit ลง git (สร้างใหม่ทุกรอบตอนรวมไฟล์เว็บ ราคาจึงสดเสมอ)
ใช้: python scripts/stockpages.py [OUT]
"""
import html, json, os, sys
from collections import defaultdict
from datetime import datetime

BASE = "https://toeylove2012.github.io/stock-screener/"
OUT = sys.argv[1] if len(sys.argv) > 1 else "_site"
BAN = ("ควรซื้อ", "ควรขาย", "จุดเข้า", "ราคาเป้าหมาย")

CATS = {
    "rocket": ("🚀", "หุ้นซิ่ง", "ขึ้นลงแรงกว่าหุ้นทั่วไป (ความผันผวนสูง)"),
    "steady": ("🏔️", "หุ้นโตมั่นคง", "ราคาเดินค่อนข้างนิ่ง ธุรกิจโตต่อเนื่อง"),
    "div": ("💌", "หุ้นปันผล", "ปันผลสูง ราคาแกว่งไม่มาก"),
    "cycle": ("🔄", "หุ้นวัฏจักร", "ขึ้นลงตามรอบเศรษฐกิจ/ราคาสินค้า"),
    "new": ("🐣", "หุ้นใหม่", "กราฟยังน้อยกว่า 3 เดือน ข้อมูลยังไม่พอ"),
}
LAB = {"swing": "จุดต่ำที่เคยเด้ง", "ma50": "เส้น 50 วัน", "ma200": "เส้น 200 วัน", "poc": "โซนวอลุ่มหนาแน่น", "val": "ขอบล่างโซนวอลุ่ม"}
STR = ["", "อ่อน", "กลาง", "แข็ง"]
SCT = {
    "hhhl": lambda v, u: "จุดสูงและจุดต่ำยกตัวขึ้น (แนวโน้มขึ้น)",
    "lhll": lambda v, u: "จุดสูงและจุดต่ำต่ำลงเรื่อยๆ (แนวโน้มลง)",
    "volup": lambda v, u: f"วันขึ้นมี volume มากกว่าวันลง ~{v} เท่า (20 วัน)",
    "voldn": lambda v, u: f"วันลงมี volume มากกว่าวันขึ้น ~{v} เท่า (20 วัน)",
    "dry": lambda v, u: f"ย่อ {v} วันแล้ว volume หดลง",
    "heavy": lambda v, u: f"วันล่าสุดลงพร้อม volume หนา {v} เท่าของปกติ",
    "ma": lambda v, u: (f"เส้น 10/20/50 วัน หันหัวขึ้นและรองอยู่ใต้ราคา ({v} ใน 3 เส้น)" if u
                        else f"เส้น 10/20/50 วัน หันหัวลงและกดอยู่เหนือราคา ({v} ใน 3 เส้น)"),
    "tight": lambda v, u: f"ช่วงแกว่ง 10 วันล่าสุดแคบลงเหลือ {v}% ของช่วงก่อนหน้า",
    "chan": lambda v, u: "ราคาเดินในช่องขาลงชัดเจน (20 วัน)",
    "retest": lambda v, u: f"ย่อลงมาแตะจุดสูงเดิมที่เคยทะลุ (${v})",
    "brklow": lambda v, u: f"หลุดจุดต่ำล่าสุด (${v})",
    "ma200hold": lambda v, u: f"ย่อมาแตะเส้น 200 วัน (${v}) แล้วยืนได้",
    "ma200lost": lambda v, u: f"หลุดเส้น 200 วัน (${v}) แล้วยังกลับขึ้นไม่ได้",
    "stack": lambda v, u: f"{v} เส้น/ด่านมากองที่ราคาใกล้กัน",
}
TH_MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]

e = lambda s: html.escape(str(s), quote=True)


def thdate(iso):
    d = datetime.fromisoformat(iso[:10])
    return f"{d.day} {TH_MON[d.month - 1]} {d.year + 543}"


def usd(v):
    return "–" if v is None else f"${v:,.2f}"


def big(v):  # หน่วยในไฟล์เป็นพันล้านดอลลาร์
    if v is None:
        return "–"
    return f"${v / 1000:,.2f} ล้านล้าน" if v >= 1000 else f"${v:,.1f} พันล้าน"


def pct(v, sign=False):
    if v is None:
        return "–"
    return (f"{v:+.2f}%" if sign else f"{v:.2f}%")


def num(v, d=1):
    return "–" if v is None else f"{v:,.{d}f}"


def sig(x, up):
    f = SCT.get(x[0])
    return f(x[1] if len(x) > 1 else "", up) if f else x[0]


CSS = """:root{color-scheme:light dark;--bg:#f6f7fb;--card:#fff;--tx:#1d2230;--mu:#667085;--ln:#e4e7ee;--up:#0f9d58;--dn:#d93025;--ac:#3b5bdb}
@media(prefers-color-scheme:dark){:root{--bg:#11141b;--card:#1a1f2a;--tx:#e8ebf2;--mu:#98a2b3;--ln:#2a3140;--up:#34c37a;--dn:#ff6b5e;--ac:#7c9cff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.6 system-ui,-apple-system,"Noto Sans Thai",sans-serif}
main{max-width:760px;margin:0 auto;padding:16px}a{color:var(--ac)}nav.bc{font-size:14px;color:var(--mu)}
h1{font-size:26px;margin:8px 0 2px}h2{font-size:18px;margin:0 0 8px}.sub{color:var(--mu);margin:0 0 12px}
.card{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:14px 16px;margin:12px 0}
.px{font-size:30px;font-weight:800}.up{color:var(--up)}.dn{color:var(--dn)}.chip{display:inline-block;border:1px solid var(--ln);border-radius:99px;padding:2px 10px;font-size:14px;margin:2px 4px 2px 0}
table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid var(--ln)}td:last-child{text-align:right;font-weight:700}
ul{padding-left:20px;margin:6px 0}.note{font-size:13px;color:var(--mu)}.cta{display:inline-block;background:var(--ac);color:#fff;text-decoration:none;font-weight:700;border-radius:12px;padding:10px 16px;margin:4px 8px 4px 0}
.grid{display:flex;flex-wrap:wrap;gap:6px}.grid a{border:1px solid var(--ln);border-radius:10px;padding:4px 10px;text-decoration:none;background:var(--card)}
footer{font-size:13px;color:var(--mu);margin:20px 0}"""


def head(title, desc, url, extra_ld):
    ld = json.dumps(extra_ld, ensure_ascii=False)
    return f"""<!doctype html><html lang="th"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="หมู่บ้านหุ้น">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(url)}"><meta property="og:image" content="{BASE}og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../icons/icon-192.png"><meta name="theme-color" content="#3b5bdb">
<script type="application/ld+json">{ld}</script>
<style>{CSS}</style></head><body><main>"""


FOOT = """<footer>ข้อมูลจากแหล่งสาธารณะ อัปเดตอัตโนมัติทุกวันทำการ อาจคลาดเคลื่อนหรือล่าช้า · ด่านรับและตาชั่งกราฟคำนวณจากกราฟราคาในอดีต ไม่ใช่การทำนาย
<br><b>ข้อมูลเพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน</b> · <a href="../index.html">หมู่บ้านหุ้น</a></footer></main></body></html>"""


def page(s, L, date, peers):
    t, n = s["t"], s.get("n") or s["t"]
    url = f"{BASE}s/{t}.html"
    px, chg = s.get("px"), s.get("chg")
    cat = CATS.get((L or {}).get("cat"))
    tech = s.get("tech") or {}
    title = f"{t} ({n}) ราคาหุ้นวันนี้ ด่านรับ ตัวเลขสำคัญ | หมู่บ้านหุ้น"
    bits = [f"{n} ({t}) ราคาล่าสุด {usd(px)}"]
    if chg is not None:
        bits.append(f"เปลี่ยนแปลง {pct(chg, True)}")
    if cat:
        bits.append(cat[1])
    if s.get("pe"):
        bits.append(f"P/E {num(s['pe'])}")
    desc = " · ".join(bits) + f" · ด่านรับตามกราฟและตาชั่งสัญญาณ อัปเดต {thdate(date)} · ข้อมูลกราฟ ไม่ใช่คำแนะนำการลงทุน"
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "หมู่บ้านหุ้น", "item": BASE},
        {"@type": "ListItem", "position": 2, "name": "หุ้นทั้งหมด", "item": BASE + "s/"},
        {"@type": "ListItem", "position": 3, "name": f"{t} {n}", "item": url}]}
    o = [head(title, desc, url, ld)]
    o.append(f'<nav class="bc"><a href="../index.html">หมู่บ้านหุ้น</a> › <a href="./">หุ้นทั้งหมด</a> › {e(t)}</nav>')
    o.append(f"<h1>{e(t)} · {e(n)}</h1>")
    o.append(f'<p class="sub">{e(s.get("sec") or "")} · {e(" / ".join(s.get("th") or []))} · ข้อมูล ณ {thdate(date)}</p>')
    cls = "up" if (chg or 0) > 0 else "dn" if (chg or 0) < 0 else ""
    o.append(f'<section class="card"><span class="px">{usd(px)}</span> <b class="{cls}">{pct(chg, True)}</b>')
    chips = []
    if cat:
        chips.append(f'<span class="chip" title="{e(cat[2])}">{cat[0]} {e(cat[1])}</span>')
    for k, lab in (("r5", "5 วัน"), ("r1m", "1 เดือน"), ("r3m", "3 เดือน")):
        if tech.get(k) is not None:
            chips.append(f'<span class="chip">{lab} {pct(tech[k], True)}</span>')
    if tech.get("a200") is not None:
        chips.append(f'<span class="chip">{"เหนือ" if tech["a200"] else "ใต้"}เส้น 200 วัน</span>')
    if L and L.get("h52"):
        chips.append(f'<span class="chip">กรอบ 52 สัปดาห์ {usd(L.get("l52"))}–{usd(L["h52"])}</span>')
    o.append("<div>" + "".join(chips) + "</div>")
    if cat:
        o.append(f'<p class="note">{cat[0]} {e(cat[1])}: {e(cat[2])} (จัดหมวดอัตโนมัติจากความผันผวนและปันผล)</p>')
    o.append("</section>")

    rows = [("มูลค่าตลาด", big(s.get("mc"))), ("P/E", num(s.get("pe"))), ("Forward P/E", num(s.get("fpe"))),
            ("P/S", num(s.get("ps"))), ("โตรายได้", pct(s.get("g"))), ("อัตรากำไรขั้นต้น", pct(s.get("gm"))),
            ("อัตรากำไรสุทธิ", pct(s.get("nm"))), ("ROE", pct(s.get("roe"))), ("ปันผล", pct(s.get("div"))),
            ("หนี้สิน/ทุน (D/E)", num(s.get("de"), 2)), ("รายได้ทั้งปี", big(s.get("rev"))), ("กระแสเงินสดอิสระ", big(s.get("fcf")))]
    o.append('<section class="card"><h2>📊 ตัวเลขสำคัญ</h2><table>' +
             "".join(f"<tr><td>{a}</td><td>{b}</td></tr>" for a, b in rows if b != "–") + "</table></section>")

    sup = (L or {}).get("sup") or []
    o.append('<section class="card"><h2>🛡️ ด่านรับตามกราฟ</h2>')
    if sup:
        o.append("<ul>")
        for i, z in enumerate(sup):
            rng = usd(z[0]) if z[0] == z[1] else f"{usd(z[0])}–{usd(z[1])}"
            dist = f" · ต่ำกว่าราคาตอนนี้ {abs(((z[0] + z[1]) / 2 / px - 1) * 100):.1f}%" if px else ""
            why = " · ".join(LAB.get(x, x) for x in z[3])
            o.append(f"<li><b>ด่านรับ {i + 1}</b> {rng} ({STR[z[2]]}){dist}<br><span class=\"note\">{e(why)}</span></li>")
        o.append("</ul>")
    else:
        o.append("<p>ตอนนี้ยังไม่มีด่านรับที่ชัดในระยะใกล้</p>")
    o.append('<p class="note">ด่านรับ = ระดับที่ราคาเคยหยุดลง/มีคนซื้อขายหนาแน่น ยิ่งหลายวิธีตรงกันยิ่ง "แข็ง" · ราคาหลุดด่านรับได้เสมอ</p></section>')

    sc = (L or {}).get("sc")
    if sc:
        u, d = sc.get("u") or [], sc.get("d") or []
        o.append(f'<section class="card"><h2>⚖️ ตาชั่งกราฟ</h2><p>สัญญาณขาขึ้น <b class="up">{len(u)}</b> · สัญญาณขาลง <b class="dn">{len(d)}</b></p><ul>')
        o += [f"<li>✔ {e(sig(x, True))}</li>" for x in u] + [f"<li>✖ {e(sig(x, False))}</li>" for x in d]
        o.append('</ul><p class="note">นับจากกราฟรายวัน ฝั่งไหนมีสัญญาณมากกว่าชัดๆ บอกว่ากราฟเอียงไปทางนั้น แต่ไม่ใช่การทำนาย</p></section>')

    nw = s.get("nw") or {}
    if (nw.get("th") or nw.get("t")) and not any(w in (nw.get("th") or "") for w in BAN):  # หัวข่าวแปลที่มีคำชี้นำ ไม่แสดง
        src = f' <span class="note">({e(nw.get("p") or "")})</span>' if nw.get("p") else ""
        link = f'<a href="{e(nw["u"])}" rel="nofollow noopener" target="_blank">{e(nw.get("th") or nw.get("t"))}</a>' if nw.get("u") else e(nw.get("th") or nw.get("t"))
        o.append(f'<section class="card"><h2>📰 ข่าวล่าสุด</h2><p>{link}{src}</p></section>')

    o.append(f'<p><a class="cta" href="../index.html#{e(t)}">เปิด {e(t)} ในตาราง</a><a class="cta" href="../home.html">🏡 ดูในหมู่บ้าน</a></p>')
    if peers:
        o.append(f'<section class="card"><h2>หุ้นกลุ่ม{e(s.get("sec") or "เดียวกัน")}</h2><div class="grid">' +
                 "".join(f'<a href="{e(p["t"])}.html">{e(p["t"])}</a>' for p in peers) + "</div></section>")
    o.append(FOOT)
    return "\n".join(o)


def index_page(stocks, date):
    url = BASE + "s/"
    title = f"รายชื่อหุ้นสหรัฐ S&P 500 และ Nasdaq-100 ทั้ง {len(stocks)} ตัว | หมู่บ้านหุ้น"
    desc = f"รวมหุ้น S&P 500 และ Nasdaq-100 แยกตามกลุ่มอุตสาหกรรม พร้อมราคา ด่านรับตามกราฟ และตัวเลขสำคัญเป็นภาษาไทย อัปเดต {thdate(date)}"
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": title, "url": url, "inLanguage": "th"}
    by = defaultdict(list)
    for s in stocks:
        by[s.get("sec") or "อื่นๆ"].append(s)
    o = [head(title, desc, url, ld), '<nav class="bc"><a href="../index.html">หมู่บ้านหุ้น</a> › หุ้นทั้งหมด</nav>',
         f"<h1>หุ้นสหรัฐทั้งหมด {len(stocks)} ตัว</h1><p class=\"sub\">S&amp;P 500 + Nasdaq-100 · ข้อมูล ณ {thdate(date)}</p>"]
    for sec in sorted(by, key=lambda k: -len(by[k])):
        L = sorted(by[sec], key=lambda s: -(s.get("mc") or 0))
        o.append(f'<section class="card"><h2>{e(sec)} ({len(L)})</h2><div class="grid">' +
                 "".join(f'<a href="{e(s["t"])}.html" title="{e(s.get("n") or "")}">{e(s["t"])}</a>' for s in L) + "</div></section>")
    o.append(FOOT)
    return "\n".join(o)


def main():
    D = json.load(open("data.json", encoding="utf-8"))
    try:
        LV = json.load(open("data/levels.json", encoding="utf-8")).get("v", {})
    except Exception:
        LV = {}
    stocks = [s for s in D["stocks"] if s.get("t") and s.get("px")]
    date = (D.get("updated_at") or datetime.utcnow().isoformat())[:10]
    os.makedirs(os.path.join(OUT, "s"), exist_ok=True)
    by = defaultdict(list)
    for s in stocks:
        by[s.get("sec")].append(s)
    for k in by:
        by[k].sort(key=lambda s: -(s.get("mc") or 0))
    bad = []
    for s in stocks:
        peers = [p for p in by[s.get("sec")] if p["t"] != s["t"]][:12]
        h = page(s, LV.get(s["t"]), date, peers)
        if any(w in h for w in BAN):  # กันพลาด: ไม่เขียนหน้านั้น แต่ไม่ทำให้การส่งเว็บทั้งรอบล้ม
            bad.append(s["t"])
            continue
        with open(os.path.join(OUT, "s", f"{s['t']}.html"), "w", encoding="utf-8") as f:
            f.write(h)
    with open(os.path.join(OUT, "s", "index.html"), "w", encoding="utf-8") as f:
        f.write(index_page(stocks, date))
    urls = [("", "1.0"), ("home.html", "0.9"), ("value.html", "0.9"), ("cards.html", "0.6"), ("portfolio.html", "0.6"), ("s/", "0.8")]
    urls += [(f"s/{s['t']}.html", "0.7") for s in stocks if s["t"] not in bad]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{BASE}{u}</loc><lastmod>{date}</lastmod><priority>{p}</priority></url>" for u, p in urls]
    sm.append("</urlset>")
    with open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(sm))
    print(f"stock pages: {len(stocks)} · sitemap urls: {len(urls)} · banned words: {bad or 'none'}")


if __name__ == "__main__":
    main()
