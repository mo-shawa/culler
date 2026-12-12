import type { Color, ColorTypes, GenNumOptions } from './types/global.types'

export function genNum({ min = 0, max = 1, isInt = false, clamp = 2 }: GenNumOptions = {}): number {
  const value = Math.random() * (max - min) + min
  return isInt ? Math.floor(value) : Number(value.toFixed(clamp))
}

function byte(value: number): string {
  return Math.round(value).toString(16).padStart(2, '0')
}

// An omitted alpha produces six-digit hex. Explicit opacity, even 1, produces eight.
export function format(type: ColorTypes, r: number, g: number, b: number, a?: number): Color {
  switch (type) {
    case 'rgb':
      return `rgb(${r}, ${g}, ${b})`
    case 'rgba':
      return `rgba(${r}, ${g}, ${b}, ${a ?? 1})`
    case 'hex':
      return `#${byte(r)}${byte(g)}${byte(b)}${a === undefined ? '' : byte(Math.floor(a * 255))}`
  }
}
