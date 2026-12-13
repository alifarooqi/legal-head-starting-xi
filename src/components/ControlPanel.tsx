import { useRef, useState, type Dispatch, type ReactNode } from 'react'
import { MAX_SUBS, MIN_SUBS } from '../config/template'
import { backgrounds } from '../data/backgrounds'
import { formations, getFormation } from '../data/formations'
import { emptySelection } from '../state/lineup'
import { usePlayer, usePlayerDirectory } from '../state/players'
import type { CustomPlayerTarget, DuplicateGroup, LineupAction, LineupState, Player, Selection } from '../types'
import { flagUrl } from '../utils/assets'
import { getUsageLabels } from '../utils/duplicates'
import { createCustomPlayerId } from '../utils/player'
import { hasPhoto } from '../utils/selection'
import { AddPlayerDialog, type NewPlayerInput } from './AddPlayerDialog'
import { PlayerOverrides } from './PlayerOverrides'
import { SearchablePlayerSelect } from './SearchablePlayerSelect'
import { AlertIcon, DownloadIcon, GearIcon, PlusIcon, SparkIcon, TrashIcon, UploadIcon } from './ui/Icons'

interface ControlPanelProps {
  state: LineupState
  dispatch: Dispatch<LineupAction>
  duplicates: DuplicateGroup[]
  onExportJson: () => void
  onImportFile: (file: File) => void
}

interface SectionProps {
  title: string
  hint?: string
  action?: ReactNode
  children: ReactNode
}

function Section({ title, hint, action, children }: SectionProps) {
  return (
    <section className="panel-section">
      <div className="panel-section-head">
        <h2>{title}</h2>
        {action}
      </div>
      {hint ? <p className="panel-hint">{hint}</p> : null}
      {children}
    </section>
  )
}

interface SelectionRowProps {
  slotLabel: string
  selection: Selection
  disabledIds: Map<string, string>
  onSelect: (playerId: string | null) => void
  onOverride: (patch: Partial<Selection>) => void
  showAvatar?: boolean
  managerFirst?: boolean
  trailing?: ReactNode
  addTarget: CustomPlayerTarget
  addLabel: string
  onRequestAdd: (target: CustomPlayerTarget, label: string, name?: string) => void
}

function SelectionRow({
  slotLabel,
  selection,
  disabledIds,
  onSelect,
  onOverride,
  showAvatar = false,
  managerFirst = false,
  trailing,
  addTarget,
  addLabel,
  onRequestAdd,
}: SelectionRowProps) {
  const [open, setOpen] = useState(false)
  const player = usePlayer(selection.playerId)
  const customised = Boolean(selection.badge) || selection.kit !== 'auto' || selection.avatar !== 'auto'

  return (
    <div className={`selection-row${open ? ' is-open' : ''}`}>
      <div className="selection-row-main">
        <span className="slot-tag">{slotLabel}</span>
        <SearchablePlayerSelect
          value={selection.playerId}
          onChange={onSelect}
          disabledIds={disabledIds}
          managerFirst={managerFirst}
          onAddPlayer={(query) => onRequestAdd(addTarget, addLabel, query)}
        />
        <button
          type="button"
          className={`override-toggle${customised ? ' is-customised' : ''}`}
          aria-label={`Overrides for ${slotLabel}`}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <GearIcon />
        </button>
        {trailing}
      </div>
      {open ? (
        <PlayerOverrides
          selection={selection}
          showAvatar={showAvatar}
          photoAvailable={hasPhoto(player)}
          onChange={onOverride}
        />
      ) : null}
    </div>
  )
}

export function ControlPanel({ state, dispatch, duplicates, onExportJson, onImportFile }: ControlPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const formation = getFormation(state.design.formationId)
  const starterLabels = getUsageLabels(state)
  const subLabels = getUsageLabels(state)
  const managerLabels = getUsageLabels(state)
  const { active, byId } = usePlayerDirectory()
  const [addDialog, setAddDialog] = useState<{
    target: CustomPlayerTarget | null
    label: string | null
    name: string
  } | null>(null)

  const duplicateLabel = duplicates
    .map((group) => `${byId.get(group.playerId)?.name ?? group.playerId} (${group.places.length}×)`)
    .join(', ')

  const requestAdd = (target: CustomPlayerTarget, label: string, name = '') =>
    setAddDialog({ target, label, name })

  const handleAddPlayer = (input: NewPlayerInput) => {
    const player: Player = {
      id: createCustomPlayerId(),
      name: input.name.trim().replace(/\s+/g, ' ').toUpperCase(),
      nationality: input.nationality,
      defaultPositionGroup: input.group,
    }
    dispatch({ type: 'ADD_CUSTOM_PLAYER', player, assignTo: addDialog?.target ?? undefined })
    setAddDialog(null)
  }

  const removeCustomPlayer = (player: Player) => {
    if (
      !window.confirm(
        `Remove ${player.name} from the squad? They will also be cleared from the XI, bench and manager.`,
      )
    ) {
      return
    }
    dispatch({ type: 'REMOVE_CUSTOM_PLAYER', playerId: player.id })
  }

  return (
    <div className="control-panel">
      <div className="panel-intro">
        <div>
          <p className="panel-eyebrow">Matchday builder</p>
          <h1>Starting XI Studio</h1>
        </div>
        <span className="panel-badge">2026</span>
      </div>

      {duplicates.length > 0 ? (
        <div className="warning-card" role="alert">
          <AlertIcon className="warning-icon" />
          <div>
            <p className="warning-title">Duplicate players</p>
            <p className="warning-text">
              {duplicateLabel} {duplicates.length === 1 ? 'is' : 'are'} used more than once. Pick a different player or
              clear the repeat.
            </p>
          </div>
          <button type="button" className="btn btn-warning" onClick={() => dispatch({ type: 'FIX_DUPLICATES' })}>
            Fix
          </button>
        </div>
      ) : null}

      <Section title="Match" hint="Shown in the VS line and the dark meta banner.">
        <div className="field-grid">
          <label className="field field--full">
            <span className="field-label">Opponent</span>
            <input
              className="control-input"
              value={state.match.opponent}
              onChange={(event) => dispatch({ type: 'SET_MATCH', key: 'opponent', value: event.target.value })}
              placeholder="Shooters"
            />
          </label>
          <label className="field">
            <span className="field-label">Date</span>
            <input
              type="date"
              className="control-input"
              value={state.match.date}
              onChange={(event) => dispatch({ type: 'SET_MATCH', key: 'date', value: event.target.value })}
            />
          </label>
          <label className="field">
            <span className="field-label">Kick-off</span>
            <input
              type="time"
              className="control-input"
              value={state.match.time}
              onChange={(event) => dispatch({ type: 'SET_MATCH', key: 'time', value: event.target.value })}
            />
          </label>
          <label className="field field--full">
            <span className="field-label">Location</span>
            <input
              className="control-input"
              value={state.match.location}
              onChange={(event) => dispatch({ type: 'SET_MATCH', key: 'location', value: event.target.value })}
              placeholder="Tsang Tai Uk"
            />
          </label>
        </div>
      </Section>

      <Section title="Design" hint="Backgrounds are local images in public/assets/backgrounds.">
        <div className="background-grid">
          {backgrounds.map((background) => (
            <button
              key={background.id}
              type="button"
              className="background-option"
              data-active={state.design.backgroundId === background.id}
              onClick={() => dispatch({ type: 'SET_BACKGROUND', backgroundId: background.id })}
              title={background.description}
            >
              <img src={`${import.meta.env.BASE_URL}assets/${background.src}`} alt="" />
              <span>{background.name}</span>
            </button>
          ))}
        </div>

        <div className="design-row">
          <div className="design-row-head">
            <span className="field-label">Formation</span>
            <span className="design-note">{formation.slots.length - 1} outfield + GK</span>
          </div>
          <div className="formation-grid">
            {formations.map((option) => (
              <button
                key={option.id}
                type="button"
                className="formation-button"
                data-active={state.design.formationId === option.id}
                onClick={() => dispatch({ type: 'SET_FORMATION', formationId: option.id })}
              >
                {option.name}
              </button>
            ))}
          </div>
        </div>

        <div className="design-row">
          <div className="design-row-head">
            <span className="field-label">Substitutes</span>
            <span className="design-note">{MIN_SUBS}–{MAX_SUBS} available</span>
          </div>
          <div className="stepper">
            <button
              type="button"
              className="stepper-button"
              onClick={() => dispatch({ type: 'SET_SUB_COUNT', count: state.subs.length - 1 })}
              disabled={state.subs.length <= MIN_SUBS}
              aria-label="Remove substitute slot"
            >
              −
            </button>
            <span className="stepper-value">{state.subs.length}</span>
            <button
              type="button"
              className="stepper-button"
              onClick={() => dispatch({ type: 'SET_SUB_COUNT', count: state.subs.length + 1 })}
              disabled={state.subs.length >= MAX_SUBS}
              aria-label="Add substitute slot"
            >
              +
            </button>
          </div>
        </div>
      </Section>

      <Section
        title="Starting XI"
        hint="Gear icon opens badge, kit and photo overrides."
        action={
          <div className="section-actions">
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setAddDialog({ target: null, label: null, name: '' })}>
              <PlusIcon className="icon" /> Add player
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => dispatch({ type: 'AUTO_FILL' })}
            >
              <SparkIcon className="icon" /> Auto-fill
            </button>
          </div>
        }
      >
        {starterLabels.size >= active.length ? (
          <p className="panel-callout">
            Every squad member is currently on the graphic. Use <strong>Clear selection</strong> in a dropdown to free a
            player, or create someone new with <strong>Add player</strong>.
          </p>
        ) : null}
        <div className="selection-list">
          {formation.slots.map((slot) => (
            <SelectionRow
              key={slot.id}
              slotLabel={slot.label}
              selection={state.starters[slot.id] ?? emptySelection()}
              disabledIds={starterLabels}
              onSelect={(playerId) => dispatch({ type: 'SET_STARTER', slotId: slot.id, playerId })}
              onOverride={(patch) => dispatch({ type: 'SET_STARTER_OVERRIDE', slotId: slot.id, patch })}
              addTarget={{ kind: 'starter', slotId: slot.id }}
              addLabel={slot.label}
              onRequestAdd={requestAdd}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Bench"
        hint="Add up to seven substitutes. The row shrinks automatically on the graphic."
        action={
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => dispatch({ type: 'SET_SUB_COUNT', count: state.subs.length + 1 })}
            disabled={state.subs.length >= MAX_SUBS}
          >
            <PlusIcon className="icon" /> Add sub
          </button>
        }
      >
        <div className="selection-list">
          {state.subs.map((sub, index) => (
            <SelectionRow
              key={index}
              slotLabel={`S${index + 1}`}
              selection={sub}
              disabledIds={subLabels}
              onSelect={(playerId) => dispatch({ type: 'SET_SUB', index, playerId })}
              onOverride={(patch) => dispatch({ type: 'SET_SUB_OVERRIDE', index, patch })}
              addTarget={{ kind: 'sub', index }}
              addLabel={`sub ${index + 1}`}
              onRequestAdd={requestAdd}
              trailing={
                <button
                  type="button"
                  className="row-icon-button"
                  aria-label={`Remove substitute ${index + 1}`}
                  disabled={state.subs.length <= MIN_SUBS}
                  onClick={() => dispatch({ type: 'SET_SUB_COUNT', count: state.subs.length - 1 })}
                >
                  <TrashIcon />
                </button>
              }
            />
          ))}
        </div>
      </Section>

      <Section title="Manager" hint="Photo, kit and badge overrides are available here too.">
        <div className="selection-list">
          <SelectionRow
            slotLabel="MGR"
            selection={state.manager}
            disabledIds={managerLabels}
            managerFirst
            showAvatar
            onSelect={(playerId) => dispatch({ type: 'SET_MANAGER', playerId })}
            onOverride={(patch) => dispatch({ type: 'SET_MANAGER_OVERRIDE', patch })}
            addTarget={{ kind: 'manager' }}
            addLabel="the manager"
            onRequestAdd={requestAdd}
          />
        </div>
      </Section>

      {state.customPlayers.length > 0 ? (
        <Section
          title="Custom players"
          hint="Added from this browser and saved with the lineup. Remove one to clear them from the graphic."
        >
          <div className="custom-list">
            {state.customPlayers.map((player) => (
              <div className="custom-row" key={player.id}>
                <span className="custom-flag">
                  <img src={flagUrl(player.nationality)} alt="" />
                </span>
                <span className="custom-name">{player.name}</span>
                <span className="custom-group">{player.defaultPositionGroup}</span>
                <button
                  type="button"
                  className="row-icon-button"
                  aria-label={`Remove ${player.name}`}
                  onClick={() => removeCustomPlayer(player)}
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      <Section
        title="Lineup file"
        hint="Autosave lives in this browser. Export JSON to move a lineup between devices."
      >
        <div className="action-grid">
          <button type="button" className="btn" onClick={onExportJson}>
            <DownloadIcon className="icon" /> Export JSON
          </button>
          <button type="button" className="btn" onClick={() => fileInputRef.current?.click()}>
            <UploadIcon className="icon" /> Import JSON
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm('Clear every player from the XI, bench and manager? Design settings stay.')) {
                dispatch({ type: 'CLEAR_SELECTIONS' })
              }
            }}
          >
            Clear selections
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden-file-input"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) onImportFile(file)
            event.target.value = ''
          }}
        />
      </Section>

      {addDialog ? (
        <AddPlayerDialog
          open
          initialName={addDialog.name}
          targetLabel={addDialog.label}
          onClose={() => setAddDialog(null)}
          onSubmit={handleAddPlayer}
        />
      ) : null}

      <footer className="panel-footer">
        <span>Legal Head FC · local-first matchday studio</span>
        <span>1080 × 1350</span>
      </footer>
    </div>
  )
}
