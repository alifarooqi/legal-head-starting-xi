export type PositionGroup = 'GK' | 'DEF' | 'MID' | 'FWD' | 'MGR'

export type KitId = 'outfield' | 'goalkeeper' | 'alternate' | 'manager'

export type KitSelection = 'auto' | KitId

export type AvatarSelection = 'auto' | 'photo' | 'kit'

/** How the pill badge is filled. `auto` keeps text badges gold and drops the fill for emoji. */
export type BadgeStyle = 'auto' | 'gold' | 'bare'

export interface Country {
  /** Flag code, e.g. "hk" or "gb-wls". */
  code: string
  name: string
}

export interface Player {
  /** Stable id used in saved lineups. */
  id: string
  /** Name printed on the graphic. */
  name: string
  /** ISO country code, a home-nation code such as gb-eng, or "trialist". */
  nationality: string
  defaultPositionGroup: PositionGroup
  /** Optional kit preference. Falls back to the position group. */
  defaultKit?: KitId
  /** Optional manager/player photo path relative to public/assets. */
  photo?: string
  shirtNumber?: number
  active?: boolean
}

export interface FormationSlot {
  id: string
  label: string
  group: Exclude<PositionGroup, 'MGR'>
  /** Horizontal position within the pitch, 0–100. */
  x: number
  /** Vertical anchor for the bottom of the name pill, 0–100. */
  y: number
}

export interface Formation {
  id: string
  name: string
  slots: FormationSlot[]
}

export interface BackgroundOption {
  id: string
  name: string
  description: string
  src: string
}

export interface Selection {
  playerId: string | null
  /** Empty, C, VC, a short custom label, or an emoji. */
  badge: string
  /** Badge fill style. Defaults to auto. */
  badgeStyle: BadgeStyle
  kit: KitSelection
  avatar: AvatarSelection
}

export interface MatchDetails {
  opponent: string
  date: string
  time: string
  location: string
}

export interface DesignSettings {
  backgroundId: string
  formationId: string
  subCount: number
}

export interface LineupState {
  version: 1
  match: MatchDetails
  design: DesignSettings
  starters: Record<string, Selection>
  subs: Selection[]
  manager: Selection
  /** Players added at runtime from the quick-add dialog. */
  customPlayers: Player[]
}

export type CustomPlayerTarget =
  | { kind: 'starter'; slotId: string }
  | { kind: 'sub'; index: number }
  | { kind: 'manager' }

export type LineupAction =
  | { type: 'SET_MATCH'; key: keyof MatchDetails; value: string }
  | { type: 'SET_BACKGROUND'; backgroundId: string }
  | { type: 'SET_FORMATION'; formationId: string }
  | { type: 'SET_SUB_COUNT'; count: number }
  | { type: 'SET_STARTER'; slotId: string; playerId: string | null }
  | { type: 'SET_STARTER_OVERRIDE'; slotId: string; patch: Partial<Selection> }
  | { type: 'SET_SUB'; index: number; playerId: string | null }
  | { type: 'SET_SUB_OVERRIDE'; index: number; patch: Partial<Selection> }
  | { type: 'SET_MANAGER'; playerId: string | null }
  | { type: 'SET_MANAGER_OVERRIDE'; patch: Partial<Selection> }
  | { type: 'ADD_CUSTOM_PLAYER'; player: Player; assignTo?: CustomPlayerTarget }
  | { type: 'REMOVE_CUSTOM_PLAYER'; playerId: string }
  | { type: 'IMPORT'; state: LineupState }
  | { type: 'CLEAR_SELECTIONS' }
  | { type: 'AUTO_FILL' }
  | { type: 'FIX_DUPLICATES' }

export interface DuplicateGroup {
  playerId: string
  places: string[]
}
