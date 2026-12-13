import {
  DEFAULT_BACKGROUND_ID,
  DEFAULT_FORMATION_ID,
  DEFAULT_SUB_COUNT,
  MAX_SUBS,
  MIN_SUBS,
} from '../config/template'
import { backgrounds } from '../data/backgrounds'
import { formations, getFormation } from '../data/formations'
import { activeRoster, getPlayer } from '../data/roster'
import {
  sampleCaptainId,
  sampleManagerId,
  sampleMatch,
  sampleStarterIds,
  sampleSubIds,
} from '../data/sample'
import { clampBadge } from '../utils/badge'
import type {
  AvatarSelection,
  BadgeStyle,
  KitSelection,
  LineupAction,
  LineupState,
  MatchDetails,
  Selection,
} from '../types'

export const STORAGE_KEY = 'legal-head:lineup:v1'

const KITS: KitSelection[] = ['auto', 'outfield', 'goalkeeper', 'alternate', 'manager']
const BADGE_STYLES: BadgeStyle[] = ['auto', 'gold', 'bare']
const AVATARS: AvatarSelection[] = ['auto', 'photo', 'kit']
const BACKGROUND_IDS = new Set(backgrounds.map((background) => background.id))
const FORMATION_IDS = new Set(formations.map((formation) => formation.id))

export function emptySelection(): Selection {
  return { playerId: null, badge: '', badgeStyle: 'auto', kit: 'auto', avatar: 'auto' }
}

function selection(playerId: string | null, patch: Partial<Selection> = {}): Selection {
  return { ...emptySelection(), playerId, ...patch }
}

export function createSampleState(): LineupState {
  const formation = getFormation(DEFAULT_FORMATION_ID)
  const starters: Record<string, Selection> = {}

  for (const slot of formation.slots) {
    const playerId = sampleStarterIds[slot.id] ?? null
    starters[slot.id] = selection(playerId, {
      badge: playerId && playerId === sampleCaptainId ? 'C' : '',
    })
  }

  return {
    version: 1,
    match: { ...sampleMatch },
    design: {
      backgroundId: DEFAULT_BACKGROUND_ID,
      formationId: DEFAULT_FORMATION_ID,
      subCount: DEFAULT_SUB_COUNT,
    },
    starters,
    subs: Array.from({ length: DEFAULT_SUB_COUNT }, (_, index) => selection(sampleSubIds[index] ?? null)),
    manager: selection(sampleManagerId),
  }
}

export function createEmptyState(): LineupState {
  const formation = getFormation(DEFAULT_FORMATION_ID)
  const starters: Record<string, Selection> = {}
  for (const slot of formation.slots) starters[slot.id] = emptySelection()

  return {
    version: 1,
    match: { opponent: '', date: '', time: '', location: '' },
    design: {
      backgroundId: DEFAULT_BACKGROUND_ID,
      formationId: DEFAULT_FORMATION_ID,
      subCount: DEFAULT_SUB_COUNT,
    },
    starters,
    subs: Array.from({ length: DEFAULT_SUB_COUNT }, () => emptySelection()),
    manager: emptySelection(),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

export function normalizeSelection(value: unknown): Selection {
  if (!isRecord(value)) return emptySelection()
  const playerId = typeof value.playerId === 'string' && getPlayer(value.playerId) ? value.playerId : null
  const badge = clampBadge(asString(value.badge))
  const badgeStyle = BADGE_STYLES.includes(value.badgeStyle as BadgeStyle)
    ? (value.badgeStyle as BadgeStyle)
    : 'auto'
  const kit = KITS.includes(value.kit as KitSelection) ? (value.kit as KitSelection) : 'auto'
  const avatar = AVATARS.includes(value.avatar as AvatarSelection) ? (value.avatar as AvatarSelection) : 'auto'
  return { playerId, badge, badgeStyle, kit, avatar }
}

function normalizeMatch(value: unknown): MatchDetails {
  if (!isRecord(value)) return { ...sampleMatch }
  return {
    opponent: asString(value.opponent, sampleMatch.opponent),
    date: asString(value.date, sampleMatch.date),
    time: asString(value.time, sampleMatch.time),
    location: asString(value.location, sampleMatch.location),
  }
}

function clampSubCount(value: unknown): number {
  const count = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : DEFAULT_SUB_COUNT
  return Math.min(MAX_SUBS, Math.max(MIN_SUBS, count))
}

/** Leniently repair a saved or imported lineup so the UI never sees bad data. */
export function normalizeState(value: unknown): LineupState {
  const base = createSampleState()
  if (!isRecord(value)) return base

  const designValue = isRecord(value.design) ? value.design : {}
  const formationId = FORMATION_IDS.has(asString(designValue.formationId))
    ? asString(designValue.formationId)
    : DEFAULT_FORMATION_ID
  const formation = getFormation(formationId)
  const subCount = clampSubCount(designValue.subCount)

  const startersValue = isRecord(value.starters) ? value.starters : {}
  const starters: Record<string, Selection> = {}
  for (const slot of formation.slots) {
    starters[slot.id] = normalizeSelection(startersValue[slot.id])
  }

  const subsValue = Array.isArray(value.subs) ? value.subs : []
  const subs = Array.from({ length: subCount }, (_, index) => normalizeSelection(subsValue[index]))

  return {
    version: 1,
    match: normalizeMatch(value.match),
    design: {
      backgroundId: BACKGROUND_IDS.has(asString(designValue.backgroundId))
        ? asString(designValue.backgroundId)
        : DEFAULT_BACKGROUND_ID,
      formationId,
      subCount,
    },
    starters,
    subs,
    manager: normalizeSelection(value.manager),
  }
}

export function parseLineupFile(value: unknown): LineupState {
  if (!isRecord(value)) throw new Error('This file does not contain a lineup.')
  if (value.version !== 1) throw new Error('Unsupported lineup version. Expected version 1.')
  if (!isRecord(value.starters) && !Array.isArray(value.subs) && !isRecord(value.match)) {
    throw new Error('This file does not look like a Legal Head lineup.')
  }
  return normalizeState(value)
}

export function loadStoredState(): LineupState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSampleState()
    return normalizeState(JSON.parse(raw) as unknown)
  } catch {
    return createSampleState()
  }
}

export function saveStoredState(state: LineupState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

function carryStarters(state: LineupState, nextFormationId: string): Record<string, Selection> {
  const previous = getFormation(state.design.formationId)
  const next = getFormation(nextFormationId)
  const remaining = previous.slots
    .map((slot) => ({ id: slot.id, group: slot.group, selection: state.starters[slot.id] ?? emptySelection() }))
    .filter((entry) => entry.selection.playerId)

  const result: Record<string, Selection> = {}

  // Keep a player in the same named slot first (ST stays ST), then match by
  // position group, then fill any remaining gaps so nobody drops off the pitch.
  for (const slot of next.slots) {
    let index = remaining.findIndex((entry) => entry.id === slot.id)
    if (index < 0) index = remaining.findIndex((entry) => entry.group === slot.group)
    if (index >= 0) {
      result[slot.id] = remaining[index].selection
      remaining.splice(index, 1)
    } else {
      result[slot.id] = emptySelection()
    }
  }

  for (const slot of next.slots) {
    if (result[slot.id].playerId || remaining.length === 0) continue
    result[slot.id] = remaining.shift()!.selection
  }

  return result
}

export function lineupReducer(state: LineupState, action: LineupAction): LineupState {
  switch (action.type) {
    case 'SET_MATCH':
      return { ...state, match: { ...state.match, [action.key]: action.value } }

    case 'SET_BACKGROUND':
      if (!BACKGROUND_IDS.has(action.backgroundId)) return state
      return { ...state, design: { ...state.design, backgroundId: action.backgroundId } }

    case 'SET_FORMATION': {
      if (!FORMATION_IDS.has(action.formationId) || action.formationId === state.design.formationId) return state
      return {
        ...state,
        design: { ...state.design, formationId: action.formationId },
        starters: carryStarters(state, action.formationId),
      }
    }

    case 'SET_SUB_COUNT': {
      const count = Math.min(MAX_SUBS, Math.max(MIN_SUBS, Math.round(action.count)))
      if (count === state.subs.length) return state
      const subs = Array.from({ length: count }, (_, index) => state.subs[index] ?? emptySelection())
      return { ...state, design: { ...state.design, subCount: count }, subs }
    }

    case 'SET_STARTER': {
      const current = state.starters[action.slotId] ?? emptySelection()
      return {
        ...state,
        starters: {
          ...state.starters,
          [action.slotId]: { ...current, playerId: action.playerId },
        },
      }
    }

    case 'SET_STARTER_OVERRIDE': {
      const current = state.starters[action.slotId] ?? emptySelection()
      return {
        ...state,
        starters: {
          ...state.starters,
          [action.slotId]: { ...current, ...action.patch },
        },
      }
    }

    case 'SET_SUB': {
      if (!state.subs[action.index]) return state
      const subs = state.subs.map((sub, index) =>
        index === action.index ? { ...sub, playerId: action.playerId } : sub,
      )
      return { ...state, subs }
    }

    case 'SET_SUB_OVERRIDE': {
      if (!state.subs[action.index]) return state
      const subs = state.subs.map((sub, index) => (index === action.index ? { ...sub, ...action.patch } : sub))
      return { ...state, subs }
    }

    case 'SET_MANAGER':
      return { ...state, manager: { ...state.manager, playerId: action.playerId } }

    case 'SET_MANAGER_OVERRIDE':
      return { ...state, manager: { ...state.manager, ...action.patch } }

    case 'IMPORT':
      return normalizeState(action.state)

    case 'LOAD_SAMPLE':
      return createSampleState()

    case 'CLEAR_SELECTIONS': {
      const starters: Record<string, Selection> = {}
      for (const slot of getFormation(state.design.formationId).slots) starters[slot.id] = emptySelection()
      return {
        ...state,
        starters,
        subs: Array.from({ length: state.design.subCount }, () => emptySelection()),
        manager: emptySelection(),
      }
    }

    case 'AUTO_FILL': {
      const used = new Set<string>()
      const formation = getFormation(state.design.formationId)
      const starters: Record<string, Selection> = {}

      for (const slot of formation.slots) {
        const current = state.starters[slot.id] ?? emptySelection()
        if (current.playerId) {
          used.add(current.playerId)
          starters[slot.id] = current
        }
      }

      const available = activeRoster.filter((player) => !used.has(player.id))
      const outfieldAvailable = available.filter((player) => player.defaultPositionGroup !== 'MGR')
      const take = (group: string): string | null => {
        const index = outfieldAvailable.findIndex((player) => player.defaultPositionGroup === group)
        if (index < 0) return null
        return outfieldAvailable.splice(index, 1)[0].id
      }

      for (const slot of formation.slots) {
        if (starters[slot.id]?.playerId) continue
        const playerId = take(slot.group) ?? take('MID') ?? take('DEF') ?? (outfieldAvailable[0]?.id ?? null)
        if (playerId) used.add(playerId)
        starters[slot.id] = selection(playerId)
      }

      const subs = state.subs.map((sub) => {
        if (sub.playerId) return sub
        const playerId = outfieldAvailable.shift()?.id ?? null
        if (playerId) used.add(playerId)
        return selection(playerId, { kit: sub.kit, avatar: sub.avatar })
      })

      let manager = state.manager
      if (!manager.playerId) {
        const managerPlayer = available.find((player) => player.defaultPositionGroup === 'MGR')
        manager = selection(managerPlayer?.id ?? null)
      }

      return { ...state, starters, subs, manager }
    }

    case 'FIX_DUPLICATES': {
      const seen = new Set<string>()
      const starters: Record<string, Selection> = {}
      const formation = getFormation(state.design.formationId)

      for (const slot of formation.slots) {
        const current = state.starters[slot.id] ?? emptySelection()
        if (current.playerId && seen.has(current.playerId)) {
          starters[slot.id] = { ...current, playerId: null, badge: '' }
        } else {
          if (current.playerId) seen.add(current.playerId)
          starters[slot.id] = current
        }
      }

      const subs = state.subs.map((sub) => {
        if (sub.playerId && seen.has(sub.playerId)) return { ...sub, playerId: null, badge: '' }
        if (sub.playerId) seen.add(sub.playerId)
        return sub
      })

      let manager = state.manager
      if (manager.playerId && seen.has(manager.playerId)) {
        manager = { ...manager, playerId: null, badge: '' }
      }

      return { ...state, starters, subs, manager }
    }

    default:
      return state
  }
}
