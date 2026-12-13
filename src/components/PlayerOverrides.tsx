import { badgeHasEmoji, clampBadge, resolveBadgeStyle } from '../utils/badge'
import type { AvatarSelection, BadgeStyle, KitSelection, Selection } from '../types'

interface PlayerOverridesProps {
  selection: Selection
  photoAvailable?: boolean
  showAvatar?: boolean
  onChange: (patch: Partial<Selection>) => void
}

const BADGE_PRESETS = ['', 'C', 'VC'] as const

const BADGE_STYLES: Array<{ value: BadgeStyle; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: 'gold', label: 'Gold' },
  { value: 'bare', label: 'Bare' },
]

const KITS: Array<{ value: KitSelection; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: 'outfield', label: 'Outfield' },
  { value: 'goalkeeper', label: 'GK' },
  { value: 'alternate', label: 'Alt' },
  { value: 'manager', label: 'Manager' },
]

const AVATARS: Array<{ value: AvatarSelection; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: 'photo', label: 'Photo' },
  { value: 'kit', label: 'Kit' },
]

export function PlayerOverrides({
  selection,
  photoAvailable = false,
  showAvatar = false,
  onChange,
}: PlayerOverridesProps) {
  const customBadge = BADGE_PRESETS.includes(selection.badge as (typeof BADGE_PRESETS)[number])
    ? ''
    : selection.badge
  const badgeSet = Boolean(selection.badge)
  const resolvedStyle = resolveBadgeStyle(selection.badge, selection.badgeStyle)
  const emojiBadge = badgeHasEmoji(selection.badge)
  const badgeEmojiClass = emojiBadge ? 'pill-badge--emoji' : ''

  return (
    <div className="overrides">
      <div className="override-row">
        <span className="override-label">Badge</span>
        <div className="override-chips">
          {BADGE_PRESETS.map((preset) => (
            <button
              key={preset || 'none'}
              type="button"
              className="chip"
              data-active={selection.badge === preset}
              onClick={() => onChange({ badge: preset })}
            >
              {preset || 'None'}
            </button>
          ))}
          <input
            className="chip chip-input"
            value={customBadge}
            placeholder="Badge or emoji"
            aria-label="Custom badge"
            onChange={(event) => onChange({ badge: clampBadge(event.target.value) })}
          />
        </div>
      </div>

      {badgeSet ? (
        <div className="override-row">
          <span className="override-label">Style</span>
          <div className="override-chips">
            {BADGE_STYLES.map((style) => (
              <button
                key={style.value}
                type="button"
                className="chip"
                data-active={selection.badgeStyle === style.value}
                onClick={() => onChange({ badgeStyle: style.value })}
              >
                {style.label}
              </button>
            ))}
            <span className="badge-preview" aria-hidden="true">
              <span className={`pill-badge pill-badge--${resolvedStyle} ${badgeEmojiClass}`.trim()}>
                {selection.badge}
              </span>
            </span>
          </div>
        </div>
      ) : null}

      <div className="override-row">
        <span className="override-label">Kit</span>
        <div className="override-chips">
          {KITS.map((kit) => (
            <button
              key={kit.value}
              type="button"
              className="chip"
              data-active={selection.kit === kit.value}
              onClick={() => onChange({ kit: kit.value })}
            >
              {kit.label}
            </button>
          ))}
        </div>
      </div>

      {showAvatar ? (
        <div className="override-row">
          <span className="override-label">Photo</span>
          <div className="override-chips">
            {AVATARS.map((avatar) => (
              <button
                key={avatar.value}
                type="button"
                className="chip"
                data-active={selection.avatar === avatar.value}
                disabled={avatar.value === 'photo' && !photoAvailable}
                onClick={() => onChange({ avatar: avatar.value })}
              >
                {avatar.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <p className="override-hint">
        {emojiBadge && resolvedStyle === 'gold'
          ? 'Emoji carry their own colours, so they can disappear on gold. Try the Bare style.'
          : selection.kit === 'auto'
            ? 'Auto picks the purple goalkeeper kit for keepers and the gold outfield kit for everyone else.'
            : 'Custom kit override applied to this graphic only.'}
      </p>
    </div>
  )
}
