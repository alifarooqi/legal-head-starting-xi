import { getFormation } from '../data/formations'
import { getPlayer } from '../data/roster'
import type { DuplicateGroup, LineupState } from '../types'

interface Usage {
  playerId: string
  places: string[]
}

export function getPlayerUsage(state: LineupState): Usage[] {
  const formation = getFormation(state.design.formationId)
  const usage = new Map<string, string[]>()

  const add = (playerId: string | null, place: string) => {
    if (!playerId) return
    const places = usage.get(playerId) ?? []
    places.push(place)
    usage.set(playerId, places)
  }

  formation.slots.forEach((slot) => {
    add(state.starters[slot.id]?.playerId ?? null, slot.label)
  })

  state.subs.forEach((sub, index) => {
    add(sub.playerId, `Sub ${index + 1}`)
  })

  add(state.manager.playerId, 'Manager')

  return [...usage.entries()].map(([playerId, places]) => ({ playerId, places }))
}

export function findDuplicates(state: LineupState): DuplicateGroup[] {
  return getPlayerUsage(state)
    .filter((entry) => entry.places.length > 1)
    .map((entry) => ({
      playerId: entry.playerId,
      places: entry.places,
    }))
}

/** Map of playerId → short place label, ignoring a specific selection. */
export function getUsageLabels(state: LineupState, ignore?: { kind: 'starter' | 'sub' | 'manager'; id: string | number }): Map<string, string> {
  const formation = getFormation(state.design.formationId)
  const labels = new Map<string, string>()

  for (const slot of formation.slots) {
    const ignoreThis = ignore?.kind === 'starter' && ignore.id === slot.id
    const playerId = state.starters[slot.id]?.playerId
    if (!ignoreThis && playerId && !labels.has(playerId)) labels.set(playerId, `XI \u00b7 ${slot.label}`)
  }

  state.subs.forEach((sub, index) => {
    const ignoreThis = ignore?.kind === 'sub' && ignore.id === index
    if (!ignoreThis && sub.playerId && !labels.has(sub.playerId)) labels.set(sub.playerId, `SUB ${index + 1}`)
  })

  if (ignore?.kind !== 'manager' && state.manager.playerId && !labels.has(state.manager.playerId)) {
    labels.set(state.manager.playerId, 'MANAGER')
  }

  return labels
}

export function duplicateNames(state: LineupState): string[] {
  return findDuplicates(state).map((group) => getPlayer(group.playerId)?.name ?? group.playerId)
}
