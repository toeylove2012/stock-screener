"""ทดสอบ scripts/aifeed.py แบบไม่ต่อเน็ต (จำลองคำตอบ Gemini) · รัน: python -m unittest tests/test_aifeed.py
(ก) เจอ 503 แล้วรอ+ลองใหม่ แล้วสลับรุ่นสำรอง  (ข) แทนค่า placeholder ด้วยตัวเลขจริงถูกต้อง
(ค) ตัดทิ้งเฉพาะบรรทัดที่มีตัวเลขแต่งเอง/ผิดกฎ และไม่เขียนทับไฟล์จริงของเว็บ"""
import hashlib, io, json, os, sys, tempfile, unittest, urllib.error
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'scripts'))
import aifeed as A


def http(code):
    return urllib.error.HTTPError('u', code, 'x', {}, io.BytesIO(b'overloaded'))


def md5(p):
    with open(p, 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()


class T(unittest.TestCase):
    def setUp(self):
        self.slept = []
        A.SLEEP = lambda s: self.slept.append(s)
        A.BRAND = None
        A.SPX = -1.25
        self.by = {'AAA': {'t': 'AAA', 'chg': -7.912, 'px': 123.456, 'tech': {'r5': 3.21, 'r1m': -10.04}, '_sec': -2.5},
                   'BBB': {'t': 'BBB', 'chg': 2.5, 'px': 50.0, 'tech': {}, '_sec': 1.0}}

    def test_a_retry_then_fallback(self):
        calls = []
        def fake(m, prompt, schema=True):
            calls.append(m)
            if m == 'main':
                raise http(503)
            return {'posts': []}
        A.ask = fake
        res, used = A.ask_retry('p', ['main', 'backup'], t0=__import__('time').time(), log=lambda *a: None)
        self.assertEqual(used, 'backup')
        self.assertEqual(calls.count('main'), len(A.BACKOFF) + 1)      # ลองรุ่นหลักครบทุกรอบก่อนสลับ
        self.assertEqual(len(self.slept), len(A.BACKOFF))               # รอ 3 ครั้ง
        for w, b in zip(self.slept, A.BACKOFF):
            self.assertTrue(b <= w <= b * 1.2 + 0.01)                   # 15s → 45s → 90s (+สุ่มไม่เกิน 20%)

    def test_a2_schema_400_retries_without_schema(self):
        seen = []
        def fake(m, prompt, schema=True):
            seen.append(schema)
            if schema:
                raise http(400)
            return {'posts': []}
        A.ask = fake
        res, used = A.ask_retry('p', ['m'], t0=__import__('time').time(), log=lambda *a: None)
        self.assertEqual(used, 'm'); self.assertEqual(seen, [True, False]); self.assertEqual(self.slept, [])

    def test_b_placeholders(self):
        al = {'AAA', 'BBB'}
        self.assertEqual(A.clean('ร่วงอีก {chg} ราคา {px}', 'AAA', self.by, al), 'ร่วงอีก -7.9% ราคา $123.46')
        self.assertEqual(A.clean('ห้าวัน {r5} เดือน {r1m:AAA} กลุ่ม {sec} ตลาด {spx}', 'AAA', self.by, al), 'ห้าวัน +3.2% เดือน -10.0% กลุ่ม -2.5% ตลาด -1.2%')
        self.assertEqual(A.clean('เพื่อน {chg:BBB} 555555', 'AAA', self.by, al), 'เพื่อน +2.5% 555555')
        self.assertEqual(A.clean('ชื่อสำรอง {{PCT}} {{PRICE:BBB}}', 'AAA', self.by, al), 'ชื่อสำรอง -7.9% $50.00')

    def test_c_drop_only_bad_lines(self):
        al = {'AAA', 'BBB'}
        self.assertIsNone(A.clean('ลงมา 8% แล้ว', 'AAA', self.by, al))          # ตัวเลขแต่งเอง
        self.assertIsNone(A.clean('ไปช้อนซื้อกัน', 'AAA', self.by, al))          # คำชี้นำซื้อขาย (กฎเดิม)
        self.assertIsNone(A.clean('ทักไป @zzz', 'AAA', self.by, al))             # @ คนที่ไม่อยู่ในเรื่อง
        self.assertIsNone(A.clean('{r5:BBB}', 'AAA', self.by, al))               # ไม่มีข้อมูลจริง = ไม่แต่ง
        EV = [{'s': self.by['AAA'], 'kind': 'move', 'cast': {'flex': self.by['BBB'], 'banter': self.by['BBB'], 'nerd': self.by['BBB']}, 'c': [self.by['BBB']]}]
        res = {'posts': [{'id': 0, 'text': 'ร่วง {chg} จุกเลย', 'replies': [
            {'by': 'BBB', 'text': 'ทางนี้ {chg} สบายๆ', 'to': ''},
            {'by': 'BBB', 'text': 'โดนไป 7 วันติด', 'to': ''},                   # ← บรรทัดนี้ต้องโดนตัดบรรทัดเดียว
            {'by': 'AAA', 'text': 'อย่าแซะ', 'to': 'BBB'}]}]}
        why = {}
        posts, drop, total, thin = A.process(res, [0], EV, self.by, why)
        self.assertEqual(len(posts), 1); self.assertEqual(drop, 1); self.assertEqual(why.get('digit'), 1)
        self.assertEqual([r['text'] for r in posts[0]['replies']], ['ทางนี้ +2.5% สบายๆ', 'อย่าแซะ'])

    def test_c2_no_overwrite_production(self):
        prod = A.OUT
        before = md5(prod) if os.path.exists(prod) else None
        with tempfile.TemporaryDirectory() as d:
            A.OUT = os.path.join(d, 'aifeed.json')
            A.KEY = 'test'; A.models = lambda: ['main', 'backup']
            def fake(m, prompt, schema=True):
                raise http(503)
            A.ask = fake
            A.DEADLINE = 1e9
            A.main()                                    # ทุกรุ่นล่ม → ต้องไม่เขียนไฟล์
            self.assertFalse(os.path.exists(A.OUT))
            A.OUT = prod
        after = md5(prod) if os.path.exists(prod) else None
        self.assertEqual(before, after)


if __name__ == '__main__':
    unittest.main(verbosity=2)
