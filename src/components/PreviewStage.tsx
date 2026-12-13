import type { RefObject } from 'react'
import { EXPORT_SCALES, GRAPHIC_HEIGHT, GRAPHIC_WIDTH, type ExportScale } from '../config/template'
import { useElementSize } from '../hooks/useElementSize'
import type { LineupState } from '../types'
import { MatchdayGraphic } from './MatchdayGraphic'
import { DownloadIcon } from './ui/Icons'

interface PreviewStageProps {
  state: LineupState
  graphicRef: RefObject<HTMLDivElement | null>
  exportScale: ExportScale
  onExportScaleChange: (scale: ExportScale) => void
  onExport: () => void
  exporting: boolean
}

export function PreviewStage({
  state,
  graphicRef,
  exportScale,
  onExportScaleChange,
  onExport,
  exporting,
}: PreviewStageProps) {
  const { ref: viewportRef, size } = useElementSize<HTMLDivElement>()
  const availableWidth = Math.max(160, size.width - 44)
  const availableHeight = Math.max(200, size.height - 28)
  const scale = Math.min(availableWidth / GRAPHIC_WIDTH, availableHeight / GRAPHIC_HEIGHT, 1)

  return (
    <div className="stage">
      <div className="stage-top">
        <div className="stage-heading">
          <span className="live-dot" aria-hidden="true" />
          <span>Live preview</span>
        </div>
        <div className="stage-meta">
          <span>{GRAPHIC_WIDTH} × {GRAPHIC_HEIGHT} px</span>
          <span className="stage-meta-sep">/</span>
          <span>Portrait</span>
        </div>
      </div>

      <div className="stage-viewport preview-grid" ref={viewportRef}>
        <div
          className="preview-frame"
          style={{ width: Math.round(GRAPHIC_WIDTH * scale), height: Math.round(GRAPHIC_HEIGHT * scale) }}
        >
          <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <div ref={graphicRef}>
              <MatchdayGraphic state={state} />
            </div>
          </div>
        </div>
      </div>

      <div className="stage-toolbar">
        <div className="export-scale">
          <span className="export-scale-label">PNG size</span>
          <div className="segmented">
            {EXPORT_SCALES.map((option) => (
              <button
                key={option}
                type="button"
                data-active={exportScale === option}
                onClick={() => onExportScaleChange(option)}
              >
                {option}× <span>{1080 * option} × {1350 * option}</span>
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="btn btn-gold btn-export" onClick={onExport} disabled={exporting}>
          <DownloadIcon className="icon" />
          {exporting ? 'Rendering PNG…' : 'Download PNG'}
        </button>
      </div>
    </div>
  )
}
