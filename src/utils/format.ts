const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/** Format YYYY-MM-DD without timezone drift. */
export function formatMatchDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value.trim().toUpperCase()
  const [, year, month, day] = match
  const monthIndex = Number(month) - 1
  const monthName = MONTHS[monthIndex] ?? month
  return `${Number(day)} ${monthName} ${year}`
}

/** Format HH:MM as a compact 12-hour time such as 2:15PM. */
export function formatMatchTime(value: string): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(value)
  if (!match) return value.trim().toUpperCase()
  const hours24 = Number(match[1])
  const minutes = match[2]
  if (Number.isNaN(hours24) || hours24 > 23) return value.trim().toUpperCase()
  const suffix = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  return `${hours12}:${minutes}${suffix}`
}

export function metaLine(date: string, time: string, location: string): string {
  return [formatMatchDate(date), formatMatchTime(time), location.trim().toUpperCase()]
    .filter(Boolean)
    .join(' \u00b7 ')
}

export function todayIso(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
