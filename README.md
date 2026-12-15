# Print bleed calculator

An independent, static example of calculating square artwork size, rounding up fractional pixels, and choosing a resolution for an image generation task. The cost example uses Nano Banana 3 reference credits. You can use the pixel calculation with any image source.

Open **index.html** in a browser. All controls work locally. No API key, analytics or material uploads are needed. Live model calls are outside the scope of this example.

## Verify the calculations

Run the tests with Node.js 24 or use the standalone Python 3 version. There are no package dependencies.

```sh
node --test calculator.test.cjs
python3 print_plan.py
python3 -m unittest test_plan
```

Both versions use a square trim, bleed on each edge, pixels per inch and a count of distinct designs. Browser inputs accept millimeters to one decimal place. The CLI uses exact fractions and raises ValueError for requests beyond the largest tier. Tests use synthetic data.

Written by Zhang Bo for VezAPI with AI assistance.
