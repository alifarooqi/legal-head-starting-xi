export const GRAPHIC_WIDTH = 1080
export const GRAPHIC_HEIGHT = 1350

export const PITCH_RECT = {
  left: 85,
  top: 499,
  width: 909,
  height: 623,
} as const

export const EXPORT_SCALES = [1, 2] as const
export type ExportScale = (typeof EXPORT_SCALES)[number]

export const EXPORT_FORMATS = ['jpg', 'png'] as const
export type ExportFormat = (typeof EXPORT_FORMATS)[number]

/** JPG is the default: a 2× export is a fraction of the PNG size and is what
 *  WhatsApp/Instagram re-compress anyway. PNG stays available for lossless use. */
export const DEFAULT_EXPORT_FORMAT: ExportFormat = 'jpg'

export const DEFAULT_BACKGROUND_ID = 'bg-1'
export const DEFAULT_FORMATION_ID = '4-2-3-1'
export const DEFAULT_SUB_COUNT = 5
export const MIN_SUBS = 0
export const MAX_SUBS = 7
