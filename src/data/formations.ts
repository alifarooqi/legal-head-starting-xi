import type { Formation } from '../types'

/**
 * Positions are percentages of the pitch box.
 * x: 0 (left) → 100 (right)
 * y: bottom of the player's name pill, 0 (top) → 100 (bottom)
 *
 * The team defends the bottom goal, matching the current template:
 * GK at the bottom, striker at the top.
 */
export const formations: Formation[] = [
  {
    id: '4-2-3-1',
    name: '4-2-3-1',
    slots: [
      { id: 'st', label: 'ST', group: 'FWD', x: 50, y: 12.5 },
      { id: 'lam', label: 'LAM', group: 'MID', x: 28, y: 32 },
      { id: 'cam', label: 'CAM', group: 'MID', x: 51, y: 33.3 },
      { id: 'ram', label: 'RAM', group: 'MID', x: 75, y: 32 },
      { id: 'cdm-l', label: 'CDM', group: 'MID', x: 39, y: 54 },
      { id: 'cdm-r', label: 'CDM', group: 'MID', x: 65, y: 54 },
      { id: 'lb', label: 'LB', group: 'DEF', x: 22, y: 72.5 },
      { id: 'lcb', label: 'LCB', group: 'DEF', x: 39, y: 78 },
      { id: 'rcb', label: 'RCB', group: 'DEF', x: 62, y: 78 },
      { id: 'rb', label: 'RB', group: 'DEF', x: 85, y: 72.5 },
      { id: 'gk', label: 'GK', group: 'GK', x: 50, y: 103.5 },
    ],
  },
  {
    id: '4-3-3',
    name: '4-3-3',
    slots: [
      { id: 'lw', label: 'LW', group: 'FWD', x: 25, y: 31 },
      { id: 'st', label: 'ST', group: 'FWD', x: 50, y: 12.5 },
      { id: 'rw', label: 'RW', group: 'FWD', x: 75, y: 31 },
      { id: 'lcm', label: 'LCM', group: 'MID', x: 26, y: 52 },
      { id: 'cm', label: 'CM', group: 'MID', x: 50, y: 50 },
      { id: 'rcm', label: 'RCM', group: 'MID', x: 74, y: 52 },
      { id: 'lb', label: 'LB', group: 'DEF', x: 18, y: 72.5 },
      { id: 'lcb', label: 'LCB', group: 'DEF', x: 39, y: 78 },
      { id: 'rcb', label: 'RCB', group: 'DEF', x: 61, y: 78 },
      { id: 'rb', label: 'RB', group: 'DEF', x: 82, y: 72.5 },
      { id: 'gk', label: 'GK', group: 'GK', x: 50, y: 103.5 },
    ],
  },
  {
    id: '3-5-2',
    name: '3-5-2',
    slots: [
      { id: 'lst', label: 'ST', group: 'FWD', x: 38, y: 12 },
      { id: 'rst', label: 'ST', group: 'FWD', x: 62, y: 12 },
      { id: 'lwb', label: 'LWB', group: 'MID', x: 21, y: 48 },
      { id: 'lcm', label: 'LCM', group: 'MID', x: 36, y: 56 },
      { id: 'cm', label: 'CM', group: 'MID', x: 50, y: 44 },
      { id: 'rcm', label: 'RCM', group: 'MID', x: 64, y: 56 },
      { id: 'rwb', label: 'RWB', group: 'MID', x: 79, y: 48 },
      { id: 'lcb', label: 'LCB', group: 'DEF', x: 26, y: 77 },
      { id: 'cb', label: 'CB', group: 'DEF', x: 50, y: 77 },
      { id: 'rcb', label: 'RCB', group: 'DEF', x: 74, y: 77 },
      { id: 'gk', label: 'GK', group: 'GK', x: 50, y: 103.5 },
    ],
  },
  {
    id: '4-4-2',
    name: '4-4-2',
    slots: [
      { id: 'lst', label: 'ST', group: 'FWD', x: 38, y: 12.5 },
      { id: 'rst', label: 'ST', group: 'FWD', x: 62, y: 12.5 },
      { id: 'lm', label: 'LM', group: 'MID', x: 22, y: 52 },
      { id: 'lcm', label: 'LCM', group: 'MID', x: 40, y: 50 },
      { id: 'rcm', label: 'RCM', group: 'MID', x: 60, y: 50 },
      { id: 'rm', label: 'RM', group: 'MID', x: 78, y: 52 },
      { id: 'lb', label: 'LB', group: 'DEF', x: 18, y: 72.5 },
      { id: 'lcb', label: 'LCB', group: 'DEF', x: 39, y: 78 },
      { id: 'rcb', label: 'RCB', group: 'DEF', x: 61, y: 78 },
      { id: 'rb', label: 'RB', group: 'DEF', x: 82, y: 72.5 },
      { id: 'gk', label: 'GK', group: 'GK', x: 50, y: 103.5 },
    ],
  },
]

export const formationById = new Map(formations.map((formation) => [formation.id, formation]))

export function getFormation(id: string): Formation {
  return formationById.get(id) ?? formations[0]
}
