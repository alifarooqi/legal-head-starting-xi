import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { roster } from '../data/roster'
import type { Player } from '../types'

interface PlayerDirectory {
  /** Everyone the lineup can resolve, including inactive trialists. */
  all: Player[]
  /** Everyone who can be picked in a dropdown. */
  active: Player[]
  byId: Map<string, Player>
}

function buildDirectory(customPlayers: Player[]): PlayerDirectory {
  const all = customPlayers.length ? [...roster, ...customPlayers] : roster
  return {
    all,
    active: all.filter((player) => player.active !== false),
    byId: new Map(all.map((player) => [player.id, player])),
  }
}

const PlayerDirectoryContext = createContext<PlayerDirectory>(buildDirectory([]))

export function PlayersProvider({
  customPlayers,
  children,
}: {
  customPlayers: Player[]
  children: ReactNode
}) {
  const value = useMemo(() => buildDirectory(customPlayers), [customPlayers])
  return <PlayerDirectoryContext.Provider value={value}>{children}</PlayerDirectoryContext.Provider>
}

export function usePlayerDirectory(): PlayerDirectory {
  return useContext(PlayerDirectoryContext)
}

export function usePlayer(id: string | null | undefined): Player | null {
  const { byId } = usePlayerDirectory()
  return id ? byId.get(id) ?? null : null
}
