import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "scripts"))
import pxlog


class T(unittest.TestCase):
    def setUp(self): pxlog.LOG = {}

    def test_missing_bars(self):   # เหตุการณ์จริงของ NVDA 21-23 ธ.ค. 2026
        a, b, c = ("2026-12-21", 141.44), ("2026-12-22", 134.93), ("2026-12-23", 140.81)
        self.assertEqual(pxlog.merge("NVDA", [a, b])[-2:], [a, b])
        self.assertEqual(pxlog.merge("NVDA", [a, c])[-2:], [b, c])     # แท่งเมื่อวานหาย
        self.assertEqual(pxlog.merge("NVDA", [a, b])[-1], c)           # แท่งวันนี้หาย ราคาไม่ถอย
        self.assertEqual(pxlog.merge("NVDA", [b, ("2026-12-23", 141.0)])[-1][1], 141.0)

    def test_split(self):
        pxlog.merge("X", [("2026-12-21", 400.0), ("2026-12-22", 404.0)])
        self.assertEqual(pxlog.merge("X", [("2026-12-21", 100.0), ("2026-12-23", 102.0)]), [("2026-12-21", 100.0), ("2026-12-23", 102.0)])

    def test_health(self):
        pxlog.LOG = {"A": {"2026-12-23": 1}, "B": {"2026-12-23": 1}, "C": {"2026-12-22": 1}}
        S = [{"t": t, "old": 1} for t in "ABC"]
        self.assertEqual(pxlog.health(S), ("2026-12-23", ["C"])); self.assertEqual([d.get("old") for d in S], [None, None, 1])
        pxlog.LOG["^spx"] = {"2026-12-24": 1}
        self.assertEqual(pxlog.health(S), ("2026-12-24", ["A", "B", "C"]))

    def test_keep(self):
        pxlog.merge("Z", [("2026-12-%02d" % i, 10.0 + i / 10) for i in range(1, 20)])
        self.assertEqual(len(pxlog.LOG["Z"]), pxlog.KEEP)


if __name__ == "__main__":
    unittest.main()
