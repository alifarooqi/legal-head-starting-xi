import type { KitId, Player, PositionGroup, Selection } from '../types'
import { assetUrl, kitUrl } from './assets'

export type SlotGroup = Exclude<PositionGroup, 'MGR'>

export function resolveKit(selection: Selection, player: Player | null, group: PositionGroup): KitId {
  if (selection.kit !== 'auto') return selection.kit
  if (player?.defaultKit) return player.defaultKit
  if (group === 'GK') return 'goalkeeper'
  if (group === 'MGR') return 'manager'
  return 'outfield'
}

export function resolveAvatar(selection: Selection, player: Player | null, group: PositionGroup): string {
  const wantsPhoto = selection.avatar === 'photo' || (selection.avatar === 'auto' && group === 'MGR')
  if (wantsPhoto && player?.photo) return assetUrl(player.photo)
  return kitUrl(resolveKit(selection, player, group))
}

export function hasPhoto(player: Player | null): boolean {
  return Boolean(player?.photo)
}
