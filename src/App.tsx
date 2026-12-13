import { useEffect, useReducer, useRef, useState } from 'react'
import { ControlPanel } from './components/ControlPanel'
import { PreviewStage } from './components/PreviewStage'
import { AlertIcon, CheckIcon } from './components/ui/Icons'
import { branding } from './config/branding'
import { DEFAULT_EXPORT_FORMAT, type ExportFormat, type ExportScale } from './config/template'
import { loadStoredState, lineupReducer, saveStoredState } from './state/lineup'
import { PlayersProvider } from './state/players'
import type { LineupState } from './types'
import { assetUrl } from './utils/assets'
import { findDuplicates } from './utils/duplicates'
import { exportFileName, exportGraphic } from './utils/exportGraphic'
import { downloadLineup, readLineupFile } from './utils/lineupFile'

interface ToastState {
  id: number
  message: string
  tone: 'success' | 'error'
}

export default function App() {
  const [state, dispatch] = useReducer(lineupReducer, undefined, loadStoredState)
  const [exportScale, setExportScale] = useState<ExportScale>(2)
  const [exportFormat, setExportFormat] = useState<ExportFormat>(DEFAULT_EXPORT_FORMAT)
  const [exporting, setExporting] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const graphicRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef<number | null>(null)

  const duplicates = findDuplicates(state)

  useEffect(() => {
    if (saveStoredState(state)) setSavedAt(Date.now())
  }, [state])

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  const notify = (message: string, tone: ToastState['tone'] = 'success') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, tone })
    toastTimer.current = window.setTimeout(() => setToast(null), 4800)
  }

  const handleExport = async () => {
    const node = graphicRef.current
    if (!node || exporting) return
    setExporting(true)
    try {
      await exportGraphic(node, {
        scale: exportScale,
        format: exportFormat,
        fileName: exportFileName(state, exportScale, exportFormat),
      })
      notify(
        `${exportFormat.toUpperCase()} downloaded at ${1080 * exportScale} × ${1350 * exportScale}.`,
      )
    } catch (error) {
      console.error(error)
      notify('Export failed. Try the 1× size or reload the page.', 'error')
    } finally {
      setExporting(false)
    }
  }

  const handleExportJson = () => {
    downloadLineup(state)
    notify('Lineup JSON downloaded.')
  }

  const handleImportFile = (file: File) => {
    readLineupFile(file)
      .then((lineup: LineupState) => {
        dispatch({ type: 'IMPORT', state: lineup })
        notify('Lineup imported.')
      })
      .catch((error: unknown) => {
        notify(error instanceof Error ? error.message : 'Could not import that lineup.', 'error')
      })
  }

  const savedLabel = savedAt
    ? `Saved locally · ${new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : 'Saved locally'

  return (
    <PlayersProvider customPlayers={state.customPlayers}>
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <img className="app-crest" src={assetUrl(branding.crest)} alt="" />
          <div>
            <p className="app-brand-kicker">Legal Head FC</p>
            <p className="app-brand-title">Starting XI Studio</p>
          </div>
        </div>

        <div className="app-header-meta">
          {duplicates.length > 0 ? (
            <span
              className="app-dupe-pill"
              title="Duplicate players are highlighted in the control panel."
            >
              <AlertIcon className="icon" />
              {duplicates.length} duplicate{duplicates.length === 1 ? '' : 's'}
            </span>
          ) : null}
          <span className="app-save">
            <CheckIcon className="icon" />
            {savedLabel}
          </span>
          <span className="app-local-pill">Local-first</span>
        </div>
      </header>

      <main className="workspace">
        <PreviewStage
          state={state}
          graphicRef={graphicRef}
          exportScale={exportScale}
          exportFormat={exportFormat}
          onExportScaleChange={setExportScale}
          onExportFormatChange={setExportFormat}
          onExport={handleExport}
          exporting={exporting}
        />

        <aside className="panel-scroll">
          <ControlPanel
            state={state}
            dispatch={dispatch}
            duplicates={duplicates}
            onExportJson={handleExportJson}
            onImportFile={handleImportFile}
          />
        </aside>
      </main>

      {toast ? (
        <div key={toast.id} className={`toast toast--${toast.tone}`} role="status">
          {toast.message}
        </div>
      ) : null}
    </div>
    </PlayersProvider>
  )
}
