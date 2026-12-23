"""ต่อ ?v=<hash เนื้อไฟล์ 8 ตัว> ให้ไฟล์ .js/.css ของเราในเว็บที่รวมแล้ว · ใช้: python scripts/hashver.py _site
ไฟล์ไหนไม่เปลี่ยน ลิงก์ก็ไม่เปลี่ยน → มือถือใช้ของในเครื่องได้เลย (เดิมต่อเลขรอบ deploy ทำให้โหลด JS ใหม่ทุกไฟล์วันละ 4 รอบ)"""
import glob, hashlib, os, re, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "_site"
TAG = re.compile(r"""(<(?:script|link)\b[^>]*?\b(?:src|href)=")([A-Za-z0-9_-]+\.(?:js|css))(")""")
LAZY = re.compile(r"""(svLoad\(')([A-Za-z0-9_-]+\.js)(')""")


def ver(name):
    p = os.path.join(OUT, name)
    if not os.path.isfile(p):
        raise SystemExit(f"hashver: หน้าเว็บอ้างถึง {name} แต่ไม่มีไฟล์")
    with open(p, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()[:8]


def rewrite(path, rx):
    with open(path, encoding="utf-8") as f:
        s = f.read()
    t, n = rx.subn(lambda m: f"{m[1]}{m[2]}?v={ver(m[2])}{m[3]}", s)
    if t != s:
        with open(path, "w", encoding="utf-8") as f:
            f.write(t)
    return n


# ไฟล์ที่ถูกโหลดทีหลังด้วย svLoad('x.js') ต้องต่อ hash ก่อน แล้วค่อยคิด hash ของไฟล์ที่เรียก
lazy = sum(rewrite(p, LAZY) for p in sorted(glob.glob(os.path.join(OUT, "*.js"))))
lazy += sum(rewrite(p, LAZY) for p in sorted(glob.glob(os.path.join(OUT, "*.html"))))   # svLoad() ในสคริปต์ของหน้า
tags = sum(rewrite(p, TAG) for p in sorted(glob.glob(os.path.join(OUT, "*.html"))))
print(f"hashver: {tags} ลิงก์ใน HTML · {lazy} ไฟล์โหลดทีหลัง")
