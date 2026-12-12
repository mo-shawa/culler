import type { GenOptions, Color } from '../types/global.types'
import { format, genNum } from '../utils'

function channel(min = 0, max = 255): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

/**
 * Generate a color. Fixed channels take precedence over inclusive ranges.
 * @example gen({ type: 'rgb', r: 0, minG: 180, maxG: 220 })
 * @example gen({ type: 'hex', alpha: false }) // six hex digits
 */
export function gen(options: GenOptions = {}): Color {
  const { type = 'rgba', alpha = true, minR, maxR, minG, maxG, minB, maxB } = options
  const r = options.r ?? channel(minR, maxR)
  const g = options.g ?? channel(minG, maxG)
  const b = options.b ?? channel(minB, maxB)
  if (type === 'rgb' || (type === 'hex' && !alpha)) return format(type, r, g, b)
  return format(type, r, g, b, options.a ?? (alpha ? genNum() : 1))
}
