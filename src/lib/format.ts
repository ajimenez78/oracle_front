const pluralize = (count: number, singular: string, plural: string) => `${count} ${count === 1 ? singular : plural}`

export const formatNotes = (count: number) => pluralize(count, 'nota', 'notas')
export const formatChanges = (count: number) => pluralize(count, 'cambio', 'cambios')
export const formatMoves = (count: number) => pluralize(count, 'movimiento', 'movimientos')

const relativeTime = new Intl.RelativeTimeFormat('es')

export function formatTimeAgo(date: Date, now = new Date()) {
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000)
  if (minutes < 1) return 'Hace un momento'
  const text = minutes < 60 ? relativeTime.format(-minutes, 'minute') : relativeTime.format(-Math.floor(minutes / 60), 'hour')
  return text[0].toUpperCase() + text.slice(1)
}
