import { useEffect, useMemo, useRef, useState } from 'react'
import { findCountry, searchCountries } from '../data/countries'
import type { PositionGroup } from '../types'
import { flagUrl } from '../utils/assets'

export interface NewPlayerInput {
  name: string
  nationality: string
  group: PositionGroup
}

interface AddPlayerDialogProps {
  open: boolean
  initialName?: string
  targetLabel?: string | null
  onClose: () => void
  onSubmit: (input: NewPlayerInput) => void
}

const GROUPS: Array<{ value: PositionGroup; label: string }> = [
  { value: 'GK', label: 'GK' },
  { value: 'DEF', label: 'DEF' },
  { value: 'MID', label: 'MID' },
  { value: 'FWD', label: 'FWD' },
]

export function AddPlayerDialog({ open, initialName = '', targetLabel, onClose, onSubmit }: AddPlayerDialogProps) {
  const [name, setName] = useState(initialName)
  const [flagQuery, setFlagQuery] = useState('')
  const [flagCode, setFlagCode] = useState<string | null>(null)
  const [flagOpen, setFlagOpen] = useState(false)
  const [group, setGroup] = useState<PositionGroup>('MID')
  const nameRef = useRef<HTMLInputElement>(null)
  const flagRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setName(initialName)
    setFlagQuery('')
    setFlagCode(null)
    setFlagOpen(false)
    setGroup('MID')
    const frame = window.requestAnimationFrame(() => nameRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [open, initialName])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const matches = useMemo(() => (flagOpen ? searchCountries(flagQuery, 6) : []), [flagOpen, flagQuery])
  const resolvedCode = flagCode ?? findCountry(flagQuery)?.code ?? null
  const trimmedName = name.trim()
  const canSubmit = trimmedName.length > 0

  if (!open) return null

  const chooseCountry = (code: string, countryName: string) => {
    setFlagCode(code)
    setFlagQuery(countryName)
    setFlagOpen(false)
  }

  return (
    <div
      className="modal-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-player-title"
        onSubmit={(event) => {
          event.preventDefault()
          if (!canSubmit) {
            nameRef.current?.focus()
            return
          }
          onSubmit({ name: trimmedName, nationality: resolvedCode ?? 'trialist', group })
        }}
      >
        <div className="modal-head">
          <div>
            <p className="modal-eyebrow">{targetLabel ? `Adding to ${targetLabel}` : 'Add to squad'}</p>
            <h2 id="add-player-title">New player</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <label className="field">
          <span className="field-label">Name</span>
          <input
            ref={nameRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Rashid"
            maxLength={26}
            autoComplete="off"
          />
        </label>

        <div className="field field--flag">
          <label className="field-label" htmlFor="new-player-flag">
            Flag
          </label>
          <div className="flag-input">
            <span className="flag-input-preview">
              <img src={flagUrl(resolvedCode ?? 'trialist')} alt="" />
            </span>
            <input
              ref={flagRef}
              id="new-player-flag"
              value={flagQuery}
              onChange={(event) => {
                setFlagQuery(event.target.value)
                setFlagCode(null)
                setFlagOpen(true)
              }}
              onFocus={() => setFlagOpen(true)}
              onBlur={() => window.setTimeout(() => setFlagOpen(false), 120)}
              placeholder="Country name or code"
              autoComplete="off"
            />
            {flagQuery ? (
              <button
                type="button"
                className="flag-input-clear"
                aria-label="Clear flag"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setFlagQuery('')
                  setFlagCode(null)
                  flagRef.current?.focus()
                }}
              >
                ×
              </button>
            ) : null}
          </div>
          {matches.length > 0 ? (
            <div className="flag-menu" role="listbox">
              {matches.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  className="flag-option"
                  role="option"
                  aria-selected={country.code === resolvedCode}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => chooseCountry(country.code, country.name)}
                >
                  <img src={flagUrl(country.code)} alt="" />
                  <span>{country.name}</span>
                  <span className="flag-option-code">{country.code}</span>
                </button>
              ))}
            </div>
          ) : null}
          <p className="field-hint">
            {resolvedCode
              ? 'Flag will be used on the name pill.'
              : flagQuery.trim()
                ? 'No matching flag — the Tryouts badge will be used.'
                : 'Leave blank for the Legal Head Tryouts badge.'}
          </p>
        </div>

        <div className="field">
          <span className="field-label">Position</span>
          <div className="modal-chips">
            {GROUPS.map((option) => (
              <button
                key={option.value}
                type="button"
                className="chip"
                data-active={group === option.value}
                onClick={() => setGroup(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="field-hint">Goalkeepers get the purple kit automatically.</p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
            Add player
          </button>
        </div>
      </form>
    </div>
  )
}
