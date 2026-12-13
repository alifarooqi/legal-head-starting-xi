import type { BadgeStyle } from '../types'

/** Badges stay short: preset marks are 1–2 characters, emoji are 1 grapheme. */
export const MAX_BADGE_GRAPHEMES = 3

const graphemeSegmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null

/** Split into user-perceived characters so emoji and flags survive trimming. */
export function badgeGraphemes(value: string): string[] {
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(value), (part) => part.segment)
  }
  return Array.from(value)
}

/**
 * Trim a badge to the allowed length without slicing surrogate pairs or
 * emoji sequences in half (a flag is two code points, a family emoji is more).
 */
export function clampBadge(value: string): string {
  const trimmed = value.trim()
  const graphemes = badgeGraphemes(trimmed)
  if (graphemes.length <= MAX_BADGE_GRAPHEMES) return trimmed.toUpperCase()
  return graphemes.slice(0, MAX_BADGE_GRAPHEMES).join('').toUpperCase()
}

const EMOJI_PATTERN =
  /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{fe0f}\u{20e3}\u{1f3fb}-\u{1f3ff}]/u

export function badgeHasEmoji(badge: string): boolean {
  return EMOJI_PATTERN.test(badge)
}

/**
 * Gold is the club look and reads well for `C`/`VC`. Emoji carry their own
 * colours, so they look best with no badge fill at all.
 */
export function resolveBadgeStyle(badge: string, style: BadgeStyle): 'gold' | 'bare' {
  if (style === 'gold' || style === 'bare') return style
  return badgeHasEmoji(badge) ? 'bare' : 'gold'
}
