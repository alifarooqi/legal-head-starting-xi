import type { KitId } from '../types'

const base = import.meta.env.BASE_URL

/** Resolve a path stored relative to public/assets. */
export function assetUrl(path: string): string {
  return `${base}assets/${path}`
}

export function flagUrl(nationality: string): string {
  if (nationality === 'trialist') return assetUrl('flags/trialist.png')
  return assetUrl(`flags/${nationality || 'xx'}.svg`)
}

export function kitUrl(kit: KitId): string {
  return assetUrl(`kits/${kit}.png`)
}

const KIT_LABELS: Record<KitId, string> = {
  outfield: 'Outfield',
  goalkeeper: 'Goalkeeper',
  alternate: 'Alternate',
  manager: 'Manager',
}

export function kitLabel(kit: KitId): string {
  return KIT_LABELS[kit]
}
