import { expect, test } from 'bun:test'
import { formatTimeAgo } from '@/lib/format'

const now = new Date('2026-12-12T12:00:00Z')

test('tells how long ago something happened', () => {
  expect(formatTimeAgo(new Date('2026-12-12T11:59:30Z'), now)).toBe('Hace un momento')
  expect(formatTimeAgo(new Date('2026-12-12T11:55:00Z'), now)).toBe('Hace 5 minutos')
  expect(formatTimeAgo(new Date('2026-12-12T10:00:00Z'), now)).toBe('Hace 2 horas')
})
