import { assetUrl, flagUrl } from '../../utils/assets'
import { badgeHasEmoji, resolveBadgeStyle } from '../../utils/badge'
import type { BadgeStyle } from '../../types'

interface PlayerNamePillProps {
  name: string | null
  nationality?: string
  badge?: string
  badgeStyle?: BadgeStyle
  glove?: boolean
  placeholder?: string
  variant?: 'starter' | 'sub' | 'manager'
}

export function PlayerNamePill({
  name,
  nationality,
  badge,
  badgeStyle = 'auto',
  glove,
  placeholder,
  variant = 'starter',
}: PlayerNamePillProps) {
  const empty = !name
  const lengthClass = name && name.length >= 13 ? 'pill-name--long' : name && name.length >= 10 ? 'pill-name--mid' : ''
  const className = ['pill', `pill--${variant}`, empty ? 'pill--empty' : ''].filter(Boolean).join(' ')
  const badgeClass = badge
    ? ['pill-badge', `pill-badge--${resolveBadgeStyle(badge, badgeStyle)}`, badgeHasEmoji(badge) ? 'pill-badge--emoji' : '']
        .filter(Boolean)
        .join(' ')
    : ''

  return (
    <div className={className}>
      {!empty && nationality ? (
        <span className="pill-flag">
          <img src={flagUrl(nationality)} alt="" draggable={false} />
        </span>
      ) : null}
      <span className={`pill-name ${lengthClass}`.trim()}>{empty ? placeholder ?? 'SELECT' : name}</span>
      {!empty && badge ? <span className={badgeClass}>{badge}</span> : null}
      {!empty && glove ? <img className="pill-glove" src={assetUrl('people/glove.png')} alt="" draggable={false} /> : null}
    </div>
  )
}
