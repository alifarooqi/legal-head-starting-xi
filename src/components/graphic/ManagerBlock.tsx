import type { Selection } from '../../types'
import { usePlayer } from '../../state/players'
import { resolveAvatar } from '../../utils/selection'
import { PlayerNamePill } from './PlayerNamePill'

interface ManagerBlockProps {
  selection: Selection
}

export function ManagerBlock({ selection }: ManagerBlockProps) {
  const player = usePlayer(selection.playerId)
  const avatar = resolveAvatar(selection, player, 'MGR')

  return (
    <div className="manager">
      <div className="manager-top">
        <span className="manager-label">MANAGER</span>
        <img
          className={`manager-photo${player ? '' : ' manager-photo--empty'}`}
          src={avatar}
          alt=""
          draggable={false}
        />
      </div>
      <PlayerNamePill
        name={player?.name ?? null}
        nationality={player?.nationality}
        badge={selection.badge}
        badgeStyle={selection.badgeStyle}
        placeholder="MANAGER"
        variant="manager"
      />
    </div>
  )
}
