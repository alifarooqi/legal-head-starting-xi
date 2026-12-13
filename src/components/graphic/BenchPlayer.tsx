import type { Selection } from '../../types'
import { usePlayer } from '../../state/players'
import { resolveAvatar } from '../../utils/selection'
import { PlayerNamePill } from './PlayerNamePill'

interface BenchPlayerProps {
  selection: Selection
  index: number
}

export function BenchPlayer({ selection, index }: BenchPlayerProps) {
  const player = usePlayer(selection.playerId)
  const avatar = resolveAvatar(selection, player, 'MID')

  return (
    <div className="bench-player">
      <img
        className={`bench-kit${player ? '' : ' bench-kit--empty'}`}
        src={avatar}
        alt=""
        draggable={false}
      />
      <PlayerNamePill
        name={player?.name ?? null}
        nationality={player?.nationality}
        badge={selection.badge}
        badgeStyle={selection.badgeStyle}
        placeholder={`SUB ${index + 1}`}
        variant="sub"
      />
    </div>
  )
}
