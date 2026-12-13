export type ShareTarget = 'whatsapp' | 'instagram'

export type ShareResult = 'shared' | 'cancelled' | 'unsupported'

/**
 * Hand an image file to the OS share sheet. On phones this is how you reach
 * WhatsApp and Instagram (Instagram has no web upload intent); desktop
 * browsers generally cannot share files, so callers fall back to a download.
 */
export async function shareImage(file: File, text: string, title = 'Legal Head Starting XI'): Promise<ShareResult> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return 'unsupported'

  const payload: ShareData = { files: [file], text, title }
  if (typeof navigator.canShare === 'function' && !navigator.canShare({ files: [file] })) {
    return 'unsupported'
  }

  try {
    await navigator.share(payload)
    return 'shared'
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    return 'unsupported'
  }
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/** Caption used for the share sheet and the WhatsApp fallback. */
export function shareCaption(input: {
  opponent: string
  date: string
  time: string
  location: string
  meta: string
}): string {
  const lines = ['Legal Head FC']
  if (input.opponent) lines.push(`vs ${input.opponent.toUpperCase()}`)
  if (input.meta) lines.push(input.meta)
  return lines.join(' · ')
}
