'use strict'
const sizes = [[1024, '1K', 4], [2048, '2K', 6], [4096, '4K', 9], [8192, '8K', 18]]
function plan(trim, bleed, ppi, designs) {
  const values = [trim, bleed, ppi, designs]
  const limits = [[1, 1000], [0, 20], [72, 1200], [1, 100000]]
  if (!values.every((v, i) => Number.isFinite(v) && v >= limits[i][0] && v <= limits[i][1] &&
      (i < 2 ? Math.abs(v * 10 - Math.round(v * 10)) < 1e-8 : Number.isInteger(v)))) {
    throw new RangeError('Use valid dimensions, an integer PPI and a whole number of designs.')
  }
  // Tenths of a millimeter keep exact boundaries exact. 1 inch = 254 tenths.
  const cut = Math.round(trim * 10)
  const sheet = cut + 2 * Math.round(bleed * 10)
  const pixels = Math.ceil(sheet * ppi / 254)
  const trimmed = Math.ceil(cut * ppi / 254)
  const match = n => sizes.find(([side]) => side >= n)
  const total = n => match(n) ? match(n)[2] * designs : null
  const tier = match(pixels)
  return {
    sheet: sheet / 10, pixels, trimmed, tier, credits: total(pixels),
    baseline: total(trimmed), before: match(trimmed), inset: (sheet - cut) / (sheet * 2)
  }
}

if (typeof module !== 'undefined') module.exports = { plan }

if (typeof document !== 'undefined') {
  const byId = id => document.getElementById(id)
  const form = byId('spec')
  const fields = ['trim', 'bleed', 'ppi', 'designs'].map(byId)
  const fmt = n => n.toLocaleString('en-US')
  const text = (id, s) => { byId(id).textContent = s }
  function render() {
    const valid = form.checkValidity()
    text('warning', valid ? '' : 'Check the highlighted fields. Use 0.1 mm steps and whole numbers for PPI and designs.')
    byId('results').hidden = !valid
    byId('preview').hidden = !valid
    byId('snippet').hidden = !valid
    if (!valid) return
    const [trim, bleed, ppi, designs] = fields.map(field => field.valueAsNumber)
    const r = plan(trim, bleed, ppi, designs)
    const pad = 300 * r.inset
    const path = 'M30 30h300v300H30Z M' + (30+pad) + ' ' + (30+pad) +
      'h' + (300-2*pad) + 'v' + (300-2*pad) + 'h-' + (300-2*pad) + 'Z'
    byId('waste').setAttribute('d', path)
    for (const [key, value] of Object.entries({ x: 30+pad, y: 30+pad, width: 300-2*pad, height: 300-2*pad })) {
      byId('cut').setAttribute(key, value)
    }
    text('cutLabel', trim + ' mm trim')
    text('outerLabel', r.sheet + ' mm artwork')
    text('drawingTitle', 'Square print with a ' + trim + ' mm trim and ' + bleed + ' mm bleed on each edge')
    text('px', fmt(r.pixels))
    text('tier', r.tier ? r.tier[1] : 'Over 8K')
    text('sum', r.tier ? fmt(r.credits) : 'N/A')
    text('equation', 'Round up (' + trim + ' + 2 × ' + bleed + ') × ' + ppi + ' ÷ 25.4 = ' + fmt(r.pixels) + ' px per side.')
    text('basis', r.tier ? fmt(designs) + ' × ' + r.tier[2] + ' credits' : 'Outside the table')
    text('tierSize', r.tier ? fmt(r.tier[0]) + ' px per side' : 'No matching tier')
    text('comparison', !r.tier ? 'No listed square output meets this brief. Ask the printer about the artwork size or the required PPI.' :
      !bleed ? 'This estimate uses no bleed. Confirm the printer allows that before committing to a size.' :
      'Without bleed, ' + fmt(r.trimmed) + ' px fits ' + r.before[1] + '. ' +
      (r.credits === r.baseline ? 'Adding bleed keeps the same tier and reservation.' :
        'Including bleed adds ' + fmt(r.credits - r.baseline) + ' credits across these designs.'))
    for (const [i, row] of [...byId('tiers').rows].entries()) {
      const selected = r.tier === sizes[i]
      row.classList.toggle('match', selected)
      row.cells[3].textContent = fmt(sizes[i][2] * designs)
      row.cells[4].textContent = selected ? 'Smallest fit' : (sizes[i][0] < r.pixels ? 'Too small' : 'Fits')
    }
    text('request', r.tier ? JSON.stringify({
      model: 'nano-banana-3',
      input: {
        prompt: 'Square travel poster of a sunset over a mountain lake. Extend the landscape to every edge. Keep the sun near the center. No lettering.',
        aspect_ratio: '1:1',
        resolution: r.tier[1],
        output_format: 'png'
      }
    }, null, 2) : 'No request suggested. The brief exceeds 8192 px per side.')
  }
  form.addEventListener('submit', e => e.preventDefault())
  form.addEventListener('input', render)
  for (const button of document.querySelectorAll('[data-brief]')) {
    button.addEventListener('click', () => {
      const values = button.dataset.brief.split(',')
      fields.forEach((field, i) => { field.value = values[i] })
      render()
    })
  }
  render()
}
