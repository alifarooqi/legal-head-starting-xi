import { toJpeg, toPng } from 'html-to-image'
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  type ExportFormat,
  type ExportScale,
} from '../config/template'

export interface ExportOptions {
  scale: ExportScale
  format: ExportFormat
  fileName?: string
}

/** High enough that text edges and the pitch texture hold up on social. */
const JPEG_QUALITY = 0.9

async function waitForFonts(): Promise<void> {
  if (!('fonts' in document)) return
  await document.fonts.ready
  const faces = ['400 16px Anton', '700 16px "Barlow Condensed"', '500 16px Inter']
  await Promise.all(
    faces.map((font) => document.fonts.load(font).catch(() => [])),
  )
}

async function waitForImages(node: HTMLElement): Promise<void> {
  const images = Array.from(node.querySelectorAll('img'))
  await Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete && image.naturalWidth > 0) {
            resolve()
            return
          }
          image.addEventListener('load', () => resolve(), { once: true })
          image.addEventListener('error', () => resolve(), { once: true })
        }),
    ),
  )
}

/**
 * Capture the unscaled 1080×1350 graphic node.
 * The preview is scaled with a CSS transform on a parent, so the node itself
 * stays at template resolution for a crisp export.
 */
async function capture(node: HTMLElement, options: Pick<ExportOptions, 'scale' | 'format'>): Promise<string> {
  await waitForFonts()
  await waitForImages(node)

  const captureOptions = {
    width: GRAPHIC_WIDTH,
    height: GRAPHIC_HEIGHT,
    pixelRatio: options.scale,
    cacheBust: false,
    backgroundColor: '#05070a',
    style: {
      transform: 'none',
      margin: '0',
      width: `${GRAPHIC_WIDTH}px`,
      height: `${GRAPHIC_HEIGHT}px`,
    },
  }

  return options.format === 'png'
    ? toPng(node, captureOptions)
    : toJpeg(node, { ...captureOptions, quality: JPEG_QUALITY })
}

/** Render the graphic to a file, ready for the share sheet. */
export async function renderGraphicBlob(
  node: HTMLElement,
  options: Pick<ExportOptions, 'scale' | 'format'>,
): Promise<Blob> {
  const dataUrl = await capture(node, options)
  const response = await fetch(dataUrl)
  return response.blob()
}

export async function exportGraphic(node: HTMLElement, options: ExportOptions): Promise<void> {
  const dataUrl = await capture(node, options)

  const link = document.createElement('a')
  link.download =
    options.fileName ?? `legal-head-starting-xi-${options.scale}x.${options.format}`
  link.href = dataUrl
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function exportFileName(
  state: { match: { date: string; opponent: string } },
  scale: ExportScale,
  format: ExportFormat,
): string {
  const parts = ['legal-head-starting-xi']
  if (state.match.date) parts.push(state.match.date)
  if (state.match.opponent) parts.push(state.match.opponent.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
  parts.push(`${scale}x`)
  return `${parts.join('-')}.${format}`
}
