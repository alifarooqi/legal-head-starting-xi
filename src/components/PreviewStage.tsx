import type { RefObject } from 'react'
import {
  EXPORT_FORMATS,
  EXPORT_SCALES,
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  type ExportFormat,
  type ExportScale,
} from '../config/template'
import { useElementSize } from '../hooks/useElementSize'
import type { LineupState } from '../types'
import { MatchdayGraphic } from './MatchdayGraphic'
import type { ShareTarget } from '../utils/share'
import { DownloadIcon, InstagramIcon, WhatsAppIcon } from './ui/Icons'

interface PreviewStageProps {
  state: LineupState
  graphicRef: RefObject<HTMLDivElement | null>
  exportScale: ExportScale
  exportFormat: ExportFormat
  onExportScaleChange: (scale: ExportScale) => void
  onExportFormatChange: (format: ExportFormat) => void
  onExport: () => void
  onShare: (target: ShareTarget) => void
  exporting: boolean
  sharing: ShareTarget | null
}

export function PreviewStage({
  state,
  graphicRef,
  exportScale,
  exportFormat,
  onExportScaleChange,
  onExportFormatChange,
  onExport,
  onShare,
  exporting,
  sharing,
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
        <div className="export-controls">
          <div className="export-scale">
            <span className="export-scale-label">Size</span>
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
          <div className="export-scale">
            <span className="export-scale-label">Format</span>
            <div className="segmented">
              {EXPORT_FORMATS.map((option) => (
                <button
                  key={option}
                  type="button"
                  data-active={exportFormat === option}
                  onClick={() => onExportFormatChange(option)}
                >
                  {option.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="stage-actions">
          <div className="share-buttons">
            <button
              type="button"
              className="btn btn-share btn-share--whatsapp"
              onClick={() => onShare('whatsapp')}
              disabled={exporting || sharing !== null}
            >
              <WhatsAppIcon className="icon" />
              {sharing === 'whatsapp' ? 'Preparing…' : 'WhatsApp'}
            </button>
            <button
              type="button"
              className="btn btn-share btn-share--instagram"
              onClick={() => onShare('instagram')}
              disabled={exporting || sharing !== null}
            >
              <InstagramIcon className="icon" />
              {sharing === 'instagram' ? 'Preparing…' : 'Instagram'}
            </button>
          </div>
          <button
            type="button"
            className="btn btn-gold btn-export"
            onClick={onExport}
            disabled={exporting || sharing !== null}
          >
            <DownloadIcon className="icon" />
            {exporting ? `Rendering ${exportFormat.toUpperCase()}…` : `Download ${exportFormat.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  )
}
