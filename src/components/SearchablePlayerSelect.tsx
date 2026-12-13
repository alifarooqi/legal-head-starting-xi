import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePlayer, usePlayerDirectory } from '../state/players'
import type { PositionGroup } from '../types'
import { flagUrl } from '../utils/assets'

interface SearchablePlayerSelectProps {
  value: string | null
  onChange: (playerId: string | null) => void
  /** playerId → where that player is already used. */
  disabledIds?: Map<string, string>
  placeholder?: string
  managerFirst?: boolean
  id?: string
  /** Opens the quick-add dialog, prefilled with whatever was typed. */
  onAddPlayer?: (query: string) => void
}

const GROUP_ORDER: Record<PositionGroup, number> = { GK: 0, DEF: 1, MID: 2, FWD: 3, MGR: 4 }
const GROUP_LABEL: Record<PositionGroup, string> = {
  MGR: 'Manager',
  GK: 'Goalkeeper',
  DEF: 'Defender',
  MID: 'Midfielder',
  FWD: 'Forward',
}

interface MenuRect {
  left: number
  top: number
  bottom: number
  width: number
}

export function SearchablePlayerSelect({
  value,
  onChange,
  disabledIds,
  placeholder = 'Choose player',
  managerFirst = false,
  id,
  onAddPlayer,
}: SearchablePlayerSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [rect, setRect] = useState<MenuRect | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const selected = usePlayer(value)
  const { active } = usePlayerDirectory()

  const sorted = useMemo(() => {
    const list = [...active]
    list.sort((a, b) => {
      const groupDelta = GROUP_ORDER[a.defaultPositionGroup] - GROUP_ORDER[b.defaultPositionGroup]
      if (groupDelta !== 0) return groupDelta
      return a.name.localeCompare(b.name)
    })
    if (managerFirst) {
      list.sort((a, b) => Number(b.defaultPositionGroup === 'MGR') - Number(a.defaultPositionGroup === 'MGR'))
    }
    return list
  }, [active, managerFirst])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return sorted
    return sorted.filter(
      (player) =>
        player.name.toLowerCase().includes(needle) ||
        player.nationality.toLowerCase().includes(needle) ||
        GROUP_LABEL[player.defaultPositionGroup].toLowerCase().includes(needle),
    )
  }, [query, sorted])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
  }, [open])

  useEffect(() => {
    if (!open) return
    const updateRect = () => {
      const element = triggerRef.current
      if (!element) return
      const box = element.getBoundingClientRect()
      setRect({ left: box.left, top: box.top, bottom: box.bottom, width: box.width })
    }
    updateRect()
    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect, true)
    return () => {
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [open])

  const isUsed = (playerId: string) => {
    const label = disabledIds?.get(playerId)
    return Boolean(label) && playerId !== value
  }

  const choose = (playerId: string | null) => {
    if (playerId && isUsed(playerId)) return
    onChange(playerId)
    setOpen(false)
  }

  const menuWidth = rect ? Math.max(rect.width, 286) : 286
  const menuLeft = rect ? Math.min(Math.max(12, rect.left), window.innerWidth - menuWidth - 12) : 12
  const spaceBelow = rect ? window.innerHeight - rect.bottom : 0
  const menuMaxHeight = Math.max(220, Math.min(340, spaceBelow - 20))
  const openUp = rect ? spaceBelow < 300 && rect.top > 340 : false

  return (
    <div className="player-select">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`player-select-trigger${open ? ' is-open' : ''}`}
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected ? (
          <>
            <span className="player-select-flag">
              <img src={flagUrl(selected.nationality)} alt="" />
            </span>
            <span className="player-select-name">{selected.name}</span>
            <span className="player-select-tag">{selected.defaultPositionGroup}</span>
          </>
        ) : (
          <span className="player-select-empty">{placeholder}</span>
        )}
        <svg className="player-select-chevron" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5.5 7.5 10 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && rect
        ? createPortal(
            <div
              ref={menuRef}
              className={`player-menu${openUp ? ' player-menu--up' : ''}`}
              style={{
                left: menuLeft,
                width: menuWidth,
                ...(openUp
                  ? { bottom: window.innerHeight - rect.top + 6, maxHeight: Math.min(360, rect.top - 20) }
                  : { top: rect.bottom + 6, maxHeight: menuMaxHeight }),
              }}
            >
              <div className="player-menu-search">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="9" cy="9" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="m13.1 13.1 3.1 3.1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setActiveIndex(0)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      event.preventDefault()
                      setOpen(false)
                    } else if (event.key === 'ArrowDown') {
                      event.preventDefault()
                      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1))
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault()
                      setActiveIndex((index) => Math.max(index - 1, 0))
                    } else if (event.key === 'Enter') {
                      event.preventDefault()
                      const player = filtered[activeIndex]
                      if (player) choose(player.id)
                    }
                  }}
                  placeholder="Search squad…"
                  aria-label="Search players"
                />
                {query ? (
                  <button type="button" className="player-menu-clear-query" onClick={() => setQuery('')} aria-label="Clear search">
                    ×
                  </button>
                ) : null}
              </div>

              <div className="player-menu-list" role="listbox">
                {value ? (
                  <button type="button" className="player-option player-option--clear" onClick={() => choose(null)}>
                    Clear selection
                  </button>
                ) : null}

                {filtered.map((player, index) => {
                  const usedLabel = disabledIds?.get(player.id)
                  const used = Boolean(usedLabel) && player.id !== value
                  return (
                    <button
                      key={player.id}
                      type="button"
                      className={[
                        'player-option',
                        player.id === value ? 'is-selected' : '',
                        index === activeIndex ? 'is-active' : '',
                        used ? 'is-used' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => choose(player.id)}
                      disabled={used}
                      role="option"
                      aria-selected={player.id === value}
                    >
                      <span className="player-option-flag">
                        <img src={flagUrl(player.nationality)} alt="" />
                      </span>
                      <span className="player-option-name">{player.name}</span>
                      <span className="player-option-meta">{used ? usedLabel : GROUP_LABEL[player.defaultPositionGroup]}</span>
                    </button>
                  )
                })}

                {filtered.length === 0 ? <p className="player-menu-empty">No players match “{query}”.</p> : null}
              </div>

              {onAddPlayer ? (
                <button
                  type="button"
                  className="player-menu-add"
                  onClick={() => {
                    const name = query.trim()
                    setOpen(false)
                    onAddPlayer(name)
                  }}
                >
                  <span className="player-menu-add-plus" aria-hidden="true">
                    +
                  </span>
                  {query.trim() ? `Add “${query.trim()}” as a new player` : 'Add a new player'}
                </button>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
