import { branding } from '../config/branding'
import { MAX_SUBS } from '../config/template'
import { backgrounds, getBackground } from '../data/backgrounds'
import { getFormation } from '../data/formations'
import { emptySelection } from '../state/lineup'
import type { LineupState } from '../types'
import type { CSSProperties } from 'react'
import { assetUrl } from '../utils/assets'
import { metaLine } from '../utils/format'
import { BenchPlayer } from './graphic/BenchPlayer'
import { ManagerBlock } from './graphic/ManagerBlock'
import { PitchPlayer } from './graphic/PitchPlayer'

interface MatchdayGraphicProps {
  state: LineupState
}

/** Shrink long opponent names so they stay inside the 940px headline area. */
function opponentFontSize(text: string): number {
  const length = text.length
  if (length <= 18) return 52
  if (length <= 24) return 46
  if (length <= 30) return 40
  if (length <= 38) return 35
  return 31
}

export function MatchdayGraphic({ state }: MatchdayGraphicProps) {
  const formation = getFormation(state.design.formationId)
  const fallbackBackground = backgrounds[0]
  const background = state.design.backgroundId
    ? getBackground(state.design.backgroundId)
    : fallbackBackground
  const opponent = state.match.opponent.trim().toUpperCase()
  const meta = metaLine(state.match.date, state.match.time, state.match.location)

  return (
    <div className="graphic" data-graphic="matchday">
      <img className="graphic-bg" src={assetUrl(background.src)} alt="" draggable={false} />
      <div className="graphic-shade" />

      <header className="graphic-header">
        <img className="sponsor sponsor--left" src={assetUrl(branding.sponsorLeft)} alt="" draggable={false} />
        <img className="crest" src={assetUrl(branding.crest)} alt="" draggable={false} />
        <img className="sponsor sponsor--right" src={assetUrl(branding.sponsorRight)} alt="" draggable={false} />
      </header>

      <div className="title-block">
        <h1 className="graphic-title">{branding.title}</h1>
        <p
          className={`graphic-opponent${opponent ? '' : ' graphic-opponent--empty'}`}
          style={{ fontSize: `${opponentFontSize(opponent)}px` }}
        >
          <span className="graphic-vs">{branding.vs}</span> {opponent || 'OPPONENT'}
        </p>
      </div>

      <div className={`meta-banner${meta ? '' : ' meta-banner--empty'}`}>
        {meta || 'DATE \u00b7 KICK-OFF \u00b7 VENUE'}
      </div>

      <div className="pitch">
        <img className="pitch-img" src={assetUrl(branding.pitch)} alt="" draggable={false} />
        <div className="pitch-players">
          {formation.slots.map((slot) => (
            <PitchPlayer
              key={slot.id}
              slot={slot}
              selection={state.starters[slot.id] ?? emptySelection()}
            />
          ))}
        </div>
      </div>

      <ManagerBlock selection={state.manager} />

      <div
        className="bench"
        data-count={state.subs.length}
        style={{ '--bench-slots': Math.min(MAX_SUBS, Math.max(5, state.subs.length)) } as CSSProperties}
      >
        {state.subs.map((sub, index) => (
          <BenchPlayer key={index} selection={sub} index={index} />
        ))}
      </div>
    </div>
  )
}
