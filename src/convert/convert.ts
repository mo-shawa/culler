import type { Color, ColorTypes } from '../types/global.types'
import { format } from '../utils'

type Channels = [red: number, green: number, blue: number, alpha?: number]

function parseHex(hex: string): Channels | undefined {
  if (!/^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(hex)) return
  const digits = hex.length <= 4 ? hex.replace(/./g, (digit) => digit + digit) : hex
  const byte = (start: number) => parseInt(digits.slice(start, start + 2), 16)
  const alpha = digits.length === 8 ? Number((byte(6) / 255).toFixed(2)) : undefined
  return [byte(0), byte(2), byte(4), alpha]
}

function parse(color: Color): Channels | undefined {
  if (color.startsWith('#')) return parseHex(color.slice(1))
  const match = /^rgba?\(([^()]+)\)$/.exec(color)
  if (!match?.[1]) return
  const values = match[1].split(',')
  if (values.length !== (color.startsWith('rgba') ? 4 : 3) || values.some((value) => !value.trim())) return
  const [r, g, b, a] = values.map(Number)
  if (r === undefined || g === undefined || b === undefined) return
  if (![r, g, b].every((n) => n >= 0 && n <= 255)) return
  if (a !== undefined && !(a >= 0 && a <= 1)) return
  return [r, g, b, a]
}

/**
 * Convert RGB, RGBA or CSS hex. RGB output blends transparency over white by default.
 * @example convert('#00f8', 'rgb', false) // 'rgb(0, 0, 255)'
 */
export function convert(color: Color, to: ColorTypes = 'rgb', preserveTransparency = true): Color {
  if (color.startsWith(to === 'hex' ? '#' : `${to}(`)) return color
  const channels = parse(color)
  if (!channels) return color
  const [r, g, b, a] = channels
  if (to === 'rgb' && preserveTransparency && a !== undefined) {
    const blend = (channel: number) => Math.floor((1 - a) * 255 + a * channel)
    return format('rgb', blend(r), blend(g), blend(b))
  }
  return format(to, r, g, b, preserveTransparency || to === 'rgba' ? a : undefined)
}
