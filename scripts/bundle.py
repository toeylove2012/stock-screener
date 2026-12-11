"""รวมไฟล์ราคาย้อนหลัง/ข่าวรายหุ้น (หุ้นละไฟล์) เป็นก้อนตามตัวอักษรแรก เพื่อให้ส่งขึ้นเว็บแค่ไม่กี่สิบไฟล์
(Vercel แผนฟรีจำกัดจำนวนไฟล์ที่อัปโหลดต่อวัน) ใช้: python scripts/bundle.py _site"""
import json, os, sys, collections
site = sys.argv[1]
for src, dst in (("history", "hb"), ("news", "nb")):
    d = os.path.join(site, src)
    if not os.path.isdir(d):
        continue
    groups = collections.defaultdict(dict)
    for fn in os.listdir(d):
        if fn.endswith(".json"):
            k = fn[:-5]
            with open(os.path.join(d, fn), encoding="utf-8") as f:
                groups[k[0].upper()][k] = json.load(f)
    os.makedirs(os.path.join(site, dst), exist_ok=True)
    for g, obj in groups.items():
        with open(os.path.join(site, dst, g + ".json"), "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print(src, "->", dst, len(groups), "bundles")

# % ตั้งแต่ต้นปี (เทียบราคาปิดวันสุดท้ายของปีก่อน) ของทุกตัว ใช้ในสรุปปี (Wrapped) โดยไม่ต้องโหลดราคาย้อนหลังทั้งหมด
hd = os.path.join(site, "history")
if os.path.isdir(hd):
    ytd, year = {}, None
    for fn in os.listdir(hd):
        if not fn.endswith(".json"):
            continue
        try:
            with open(os.path.join(hd, fn), encoding="utf-8") as f:
                h = json.load(f)
            d, c = h.get("ld") or h.get("d") or [], h.get("lc") or h.get("c") or []
            if not d or len(d) != len(c):
                continue
            y = d[-1][:4]
            i = next((k for k, x in enumerate(d) if x >= y + "-01-01"), None)
            if i is None or i < 1 or not c[i - 1] or not c[-1]:
                continue
            ytd[h.get("t") or fn[:-5]] = round((c[-1] / c[i - 1] - 1) * 100, 2)
            year = year or int(y)
        except Exception:
            continue
    if ytd:
        os.makedirs(os.path.join(site, "data"), exist_ok=True)
        with open(os.path.join(site, "data", "ytd.json"), "w", encoding="utf-8") as f:
            json.dump({"y": year, "v": ytd}, f, separators=(",", ":"))
        print("ytd", len(ytd))
