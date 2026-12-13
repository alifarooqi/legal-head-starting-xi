import type { Selection } from '../../types'
import { usePlayer } from '../../state/players'
import { resolveAvatar } from '../../utils/selection'
import type { FormationSlot } from '../../types'
import { PlayerNamePill } from './PlayerNamePill'

interface PitchPlayerProps {
  slot: FormationSlot
  selection: Selection
}

export function PitchPlayer({ slot, selection }: PitchPlayerProps) {
  const player = usePlayer(selection.playerId)
  const avatar = resolveAvatar(selection, player, slot.group)

  return (
    <div
      className="pitch-player"
      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
      data-slot={slot.id}
    >
      <img
        className={`player-kit${player ? '' : ' player-kit--empty'}`}
        src={avatar}
        alt=""
        draggable={false}
      />
      <PlayerNamePill
        name={player?.name ?? null}
        nationality={player?.nationality}
        badge={selection.badge}
        badgeStyle={selection.badgeStyle}
        glove={slot.group === 'GK'}
        placeholder={slot.label}
      />
    </div>
  )
}
