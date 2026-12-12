import culler, { type Color, type ColorTypes } from '../index'

it('defaults to RGB on white', () => {
  expect(culler.convert('#ff00ff')).toBe('rgb(255, 0, 255)')
  expect(culler.convert('rgba(255, 0, 255, 0.5)')).toBe('rgb(255, 127, 255)')
})

it('passes through unrecognized input from JavaScript', () => {
  // @ts-expect-error JavaScript callers can supply arbitrary strings.
  expect(culler.convert('not a color')).toBe('not a color')
})

it.each<[Color, ColorTypes, Color]>([
  ['rgb(255, 0, 255)', 'rgba', 'rgba(255, 0, 255, 1)'],
  ['rgb(1.5, 30, 245)', 'rgba', 'rgba(1.5, 30, 245, 1)'],
  ['rgb(1.5, 30, 245)', 'hex', '#021ef5'],
  ['rgb(225, 30, 245)', 'hex', '#e11ef5'],
  ['rgb(255, 0, 255)', 'rgb', 'rgb(255, 0, 255)'],
  ['rgba(255, 0, 255, 0.5)', 'rgb', 'rgb(255, 127, 255)'],
  ['rgba(255, 0, 255, 0.25)', 'rgb', 'rgb(255, 191, 255)'],
  ['rgba(225, 20, 155, 0.35)', 'hex', '#e1149b59'],
  ['rgba(255, 0, 255, 0.5)', 'rgba', 'rgba(255, 0, 255, 0.5)'],
  ['#e1149b', 'rgb', 'rgb(225, 20, 155)'],
  ['#e1149b59', 'rgb', 'rgb(244, 172, 220)'],
  ['#e1149b', 'rgba', 'rgba(225, 20, 155, 1)'],
  ['#e1149b59', 'rgba', 'rgba(225, 20, 155, 0.35)'],
  ['#e1149b', 'hex', '#e1149b'],
])('converts %s to %s', (color, to, expected) => {
  expect(culler.convert(color, to)).toBe(expected)
})

it('can drop opacity without blending the other channels', () => {
  expect(culler.convert('rgba(255, 0, 255, 0.5)', 'rgb', false)).toBe('rgb(255, 0, 255)')
  expect(culler.convert('rgba(225, 20, 155, 0.35)', 'hex', false)).toBe('#e1149b')
  expect(culler.convert('#e1149b59', 'rgb', false)).toBe('rgb(225, 20, 155)')
  expect(culler.convert('rgba(1, 2, 255, 1)', 'hex', false)).toBe('#0102ff')
})

describe('CSS hex channels', () => {
  it('pads each channel separately, even when the unpadded total is six digits', () => {
    expect(culler.convert('rgba(1, 2, 255, 1)', 'hex')).toBe('#0102ffff')
    expect(culler.convert('rgba(0, 16, 255, 0)', 'hex')).toBe('#0010ff00')
  })

  it('expands short hex, including alpha, before conversion', () => {
    expect(culler.convert('#aBc')).toBe('rgb(170, 187, 204)')
    expect(culler.convert('#09f8', 'rgba')).toBe('rgba(0, 153, 255, 0.53)')
    expect(culler.convert('#00f0')).toBe('rgb(255, 255, 255)')
    expect(culler.convert('#00f0', 'rgb', false)).toBe('rgb(0, 0, 255)')
  })

  it('leaves malformed hex unchanged', () => {
    for (const color of ['#', '#12', '#12345', '#xxxx', '#1234567', '#123456789'] as const) {
      expect(culler.convert(color, 'rgba')).toBe(color)
    }
  })

  it('writes every byte as exactly two digits in both public APIs', () => {
    for (let n = 0; n < 256; n++) {
      const hex = `#00${n.toString(16).padStart(2, '0')}ffff`
      expect(culler.convert(`rgba(0, ${n}, 255, 1)`, 'hex')).toBe(hex)
      expect(culler.gen({ type: 'hex', r: 0, g: n, b: 255, a: 1 })).toBe(hex)
    }
  })
})
