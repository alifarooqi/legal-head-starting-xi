import { parseLineupFile } from '../state/lineup'
import type { LineupState } from '../types'

export function lineupFileName(state: LineupState): string {
  const parts = ['legal-head-lineup']
  if (state.match.date) parts.push(state.match.date)
  if (state.match.opponent) parts.push(state.match.opponent.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
  return `${parts.join('-')}.json`
}

export function downloadLineup(state: LineupState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = lineupFileName(state)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function readLineupFile(file: File): Promise<LineupState> {
  const text = await file.text()
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  return parseLineupFile(parsed)
}
