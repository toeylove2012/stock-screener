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
