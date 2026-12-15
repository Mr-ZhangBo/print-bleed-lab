import unittest
from print_plan import plan

class PrintPlan(unittest.TestCase):
    def test_booklet(self):
        self.assertEqual(plan(170, 0, 300, 20), (2008, '2K', 120))
        self.assertEqual(plan(170, 3, 300, 20), (2079, '4K', 180))
        self.assertEqual(plan(167, 3, 300, 20), (2044, '2K', 120))

    def test_edges(self):
        for side, tier, price in [(1024, "1K", 4), (2048, "2K", 6),
                                  (4096, "4K", 9), (8192, "8K", 18)]:
            self.assertEqual(plan(str(side // 10) + "." + str(side % 10),
                                  0, 254, 1), (side, tier, price))
        self.assertEqual(plan('204.81',0,254,1), (2049, '4K', 9))
        self.assertEqual(plan(168,3,300,1), (2056, '4K', 9))

    def test_above_max(self):
        with self.assertRaises(ValueError):
            plan('819.21', 0, 254, 2)

    def test_bad_input(self):
        for args in [(0,0,300,5), (10,-1,400,5), (19,2,0,2),
                     (17,0,300,0), (19,0,300,2.5), (1,0,True,1)]:
            with self.assertRaises(ValueError):
                plan(*args)

    def test_integer_reference(self):
        for mm in range(1, 305):
            for bleed in range(0, 7):
                for ppi in (72, 150, 300, 600):
                    px = ((mm + 2*bleed)*ppi*10 + 253)//254
                    candidates = [(n, c) for n, c in [(1,4), (2,6), (4,9), (8,18)] if n*1024 >= px]
                    n, credits = candidates[0]
                    self.assertEqual(plan(mm, bleed, ppi, 7), (px, str(n)+'K', credits*7))

if __name__ == '__main__':
    unittest.main()
