import { gen } from './gen/gen'
import { apply } from './apply/apply'
import { convert } from './convert/convert'
import { genNum } from './utils'

export type { GenOptions, ApplyQuery, Color, ColorTypes, ConvertOptions, GenNumOptions } from './types/global.types'

export { gen, apply, convert, genNum }

export default { gen, apply, convert, genNum }
