import type { Player } from '../types'

/**
 * Squad for the 2026-27 season, from the Starting XI Studio responses sheet.
 *
 * nationality: ISO 3166-1 alpha-2 code, a home-nation code such as
 * gb-eng / gb-sct / gb-wls, or "trialist".
 * defaultPositionGroup: GK, DEF, MID, FWD, or MGR.
 * defaultKit: optional; auto uses GK for goalkeepers, manager for MGR,
 * and outfield for everyone else.
 * photo: optional path under public/assets, e.g. people/manager.png.
 *
 * The sheet collected countries as free text, so the spellings are normalised
 * here instead of being stored raw:
 *
 *   Pakistan / Pakistani ...................... pk
 *   Britain / UK / United Kingdom ............. gb   (Union Jack)
 *   United States / United States of America /
 *     USA / Usa ............................... us
 *   Bangladesh ................................ bd
 *   Kazakhstan ................................ kz
 *   Ireland ................................... ie
 *   India ..................................... in
 *   Canada .................................... ca
 *   Hong Kong ................................. hk
 *   Argentina ................................. ar
 *   Italy ..................................... it
 *   Malaysia .................................. my
 *   Belgium ................................... be
 *   Japan ..................................... jp
 *   Mexico .................................... mx
 *   Singapore ................................. sg
 *   Nepal ..................................... np
 *   China / CHINA ............................. cn
 *   Wales ..................................... gb-wls
 */
export const roster: Player[] = [
  // Goalkeepers
  { id: 'arjun', name: 'ARJUN', nationality: 'in', defaultPositionGroup: 'GK' },
  { id: 'ryan', name: 'RYAN', nationality: 'hk', defaultPositionGroup: 'GK', defaultKit: 'goalkeeper' },

  // Defenders
  { id: 'abhi', name: 'ABHI', nationality: 'in', defaultPositionGroup: 'DEF' },
  { id: 'ali', name: 'ALI', nationality: 'pk', defaultPositionGroup: 'DEF' },
  { id: 'conor', name: 'CONOR', nationality: 'ie', defaultPositionGroup: 'DEF' },
  { id: 'dan', name: 'DAN', nationality: 'us', defaultPositionGroup: 'DEF' },
  { id: 'farhad', name: 'FARHAD', nationality: 'bd', defaultPositionGroup: 'DEF' },
  { id: 'marcus', name: 'MARCUS', nationality: 'my', defaultPositionGroup: 'DEF' },
  { id: 'mathieu', name: 'MATHIEU', nationality: 'be', defaultPositionGroup: 'DEF' },
  { id: 'nitin', name: 'NITIN', nationality: 'in', defaultPositionGroup: 'DEF' },
  { id: 'rakhat', name: 'RAKHAT', nationality: 'kz', defaultPositionGroup: 'DEF' },
  { id: 'umair', name: 'UMAIR', nationality: 'pk', defaultPositionGroup: 'DEF' },

  // Midfielders
  { id: 'alessandro', name: 'ALESSANDRO', nationality: 'it', defaultPositionGroup: 'MID' },
  { id: 'andy', name: 'ANDY', nationality: 'hk', defaultPositionGroup: 'MID' },
  { id: 'cliff', name: 'CLIFF', nationality: 'us', defaultPositionGroup: 'MID' },
  { id: 'damian', name: 'DAMIAN', nationality: 'ar', defaultPositionGroup: 'MID' },
  { id: 'daniel', name: 'DANIEL (YZ)', nationality: 'cn', defaultPositionGroup: 'MID' },
  { id: 'hiro', name: 'HIRO', nationality: 'jp', defaultPositionGroup: 'MID' },
  { id: 'jan', name: 'JAN', nationality: 'hk', defaultPositionGroup: 'MID' },
  { id: 'jay', name: 'JAY', nationality: 'hk', defaultPositionGroup: 'MID' },
  { id: 'matt', name: 'MATT', nationality: 'us', defaultPositionGroup: 'MID' },
  { id: 'nat', name: 'NAT', nationality: 'gb', defaultPositionGroup: 'MID' },
  { id: 'owen', name: 'OWEN', nationality: 'us', defaultPositionGroup: 'MID' },
  { id: 'rich', name: 'RICH', nationality: 'gb', defaultPositionGroup: 'MID' },
  { id: 'victor', name: 'VICTOR', nationality: 'ca', defaultPositionGroup: 'MID' },

  // Forwards
  { id: 'alan', name: 'ALAN', nationality: 'in', defaultPositionGroup: 'FWD' },
  { id: 'deon', name: 'DEON', nationality: 'gb', defaultPositionGroup: 'FWD' },
  { id: 'hamad', name: 'HAMAD', nationality: 'pk', defaultPositionGroup: 'FWD' },
  { id: 'jethro', name: 'JETHRO', nationality: 'hk', defaultPositionGroup: 'FWD' },
  { id: 'joshua', name: 'JOSHUA', nationality: 'gb', defaultPositionGroup: 'FWD' },
  { id: 'kinshuk', name: 'KINSHUK', nationality: 'in', defaultPositionGroup: 'FWD' },
  { id: 'luis', name: 'LUIS', nationality: 'mx', defaultPositionGroup: 'FWD' },
  { id: 'mike', name: 'MIKE', nationality: 'us', defaultPositionGroup: 'FWD' },
  { id: 'naveed', name: 'NAVEED', nationality: 'pk', defaultPositionGroup: 'FWD' },
  { id: 'reza', name: 'REZA', nationality: 'bd', defaultPositionGroup: 'FWD' },
  { id: 'seon', name: 'SEON', nationality: 'np', defaultPositionGroup: 'FWD' },
  { id: 'yi-yo', name: 'YI YO', nationality: 'sg', defaultPositionGroup: 'FWD' },

  // Manager
  {
    id: 'simon',
    name: 'SIMON',
    nationality: 'gb-wls',
    defaultPositionGroup: 'MGR',
    defaultKit: 'manager',
    photo: 'people/manager.png',
  },

  // Trialists from the 2025-26 template. Kept so the saved slide 4 sample
  // still resolves, but hidden from the player picker until they sign.
  { id: 'cris', name: 'CRIS', nationality: 'trialist', defaultPositionGroup: 'DEF', active: false },
  { id: 'muaadh', name: 'MUAADH', nationality: 'trialist', defaultPositionGroup: 'FWD', active: false },
  { id: 'waqas', name: 'WAQAS', nationality: 'trialist', defaultPositionGroup: 'MID', active: false },
]

export const playersById = new Map(roster.map((player) => [player.id, player]))

export const activeRoster = roster.filter((player) => player.active !== false)

export function getPlayer(id: string | null | undefined): Player | null {
  return id ? playersById.get(id) ?? null : null
}
