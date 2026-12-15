const { plan } = require('./calculator.js')
const assert = require('node:assert/strict')
const test = require('node:test')

test('a three millimeter bleed crosses the 2K boundary', () => {
  for (const [trim, bleed, px, tier, credits] of [
    [170, 0, 2008, '2K', 120], [170, 3, 2079, '4K', 180],
    [167, 3, 2044, '2K', 120], [168, 3, 2056, '4K', 180]
  ]) {
    const result = plan(trim, bleed, 300, 20)
    assert.deepEqual([result.pixels, result.tier[1], result.credits], [px, tier, credits])
  }
})
test('square tier limits are inclusive', () => {
  for (const side of [1024, 2048, 4096, 8192]) {
    assert.equal(plan(side/10, 0, 254, 1).tier[0], side)
    assert.equal(plan((side+1)/10, 0, 254, 1).tier?.[0] ?? null, side === 8192 ? null : 2 * side)
  }
})
test('a brief above 8K has no price', () => {
  assert.equal(plan(1000,20,1200,100000).credits, null)
})
test('invalid input', () => {
  for (const v of [[-1,2,300,1], [1,-1,300,1], [100,0,72,0], [10,0,100.5,2],
    [10,0,72,1.1], [10.11,0,300,1], [NaN,1,300,1], [200,0,Infinity,4]]) {
    assert.throws(() => plan(...v), RangeError)
  }
})
test('compare integer arithmetic with a rational reference', () => {
  for (let t=1; t<=304; t++) for (let b=0; b<=6; b++) for (const p of [72,150,300,600]) {
    const r=plan(t,b,p,7)
    const px=Number((BigInt((t+2*b)*p)*10n + 253n) / 254n)
    assert.equal(r.pixels,px)
    assert.equal(r.credits, 7 * (px <= 1024 ? 4 : px <= 2048 ? 6 : px <= 4096 ? 9 : 18))
  }
})
