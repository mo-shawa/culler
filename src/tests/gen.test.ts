import culler from '../index'

const rgbaPattern = /^rgba\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d*(?:\.\d+)?)\)$/

const rgbPattern = /^rgb\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\)$/

it('defaults to RGBA', () => {
  expect(culler.gen()).toMatch(rgbaPattern)
})

it('generates the requested CSS format', () => {
  expect(culler.gen({ type: 'rgb' })).toMatch(rgbPattern)
  expect(culler.gen({ type: 'rgba' })).toMatch(rgbaPattern)
  expect(culler.gen({ type: 'hex' })).toMatch(/^#[a-f0-9]{8}$/)
  expect(culler.gen({ type: 'hex', alpha: false })).toMatch(/^#[a-f0-9]{6}$/)
})

it('keeps explicit values, including fully transparent black', () => {
  expect(culler.gen({ r: 255, g: 255, b: 255, a: 0.5 })).toBe('rgba(255, 255, 255, 0.5)')
  expect(culler.gen({ type: 'hex', r: 0, g: 0, b: 0, a: 0 })).toBe('#00000000')
})

it('can reach both ends of a channel range and holds fixed channels constant', () => {
  const random = jest.spyOn(Math, 'random')
  try {
    const options = { minR: 8, maxR: 9, b: 0, type: 'rgb' } as const
    random.mockReturnValue(0)
    expect(culler.gen(options)).toBe('rgb(8, 0, 0)')
    random.mockReturnValue(1 - Number.EPSILON)
    expect(culler.gen(options)).toBe('rgb(9, 255, 0)')
  } finally {
    random.mockRestore()
  }
})
