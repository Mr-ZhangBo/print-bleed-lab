from fractions import Fraction
from math import ceil

# Square Nano Banana 3 outputs, 15 December 2026.
TIERS = [(1024, "1K", 4), (2048, "2K", 6),
         (4096, "4K", 9), (8192, "8K", 18)]

def plan(trim_mm, bleed_mm, ppi, designs):
    trim = Fraction(str(trim_mm))
    bleed = Fraction(str(bleed_mm))
    if trim <= 0 or bleed < 0:
        raise ValueError("Check trim and bleed")
    if any(type(n) is not int or n <= 0 for n in (ppi, designs)):
        raise ValueError("Use positive whole numbers")
    pixels = ceil((trim + 2 * bleed) * ppi / Fraction("25.4"))
    for side, tier, rate in TIERS:
        if side >= pixels:
            return pixels, tier, designs * rate
    raise ValueError("More than 8192 pixels required per side")

if __name__ == "__main__":
    for trim, bleed in [(170, 0), (170, 3), (167, 3)]:
        print(plan(trim, bleed, 300, 20))
