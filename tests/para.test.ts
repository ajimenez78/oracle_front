import { expect, test } from 'bun:test'
import type { Page } from '@/lib/api/types'
import { categoryOfPath, nextScope, summarizePages } from '@/lib/para'
import { allPages, connected, FIRST_NOTES } from './helpers'

const page = (id: string, title: string, parentId: string | null): Page => ({ id, title, url: '', parentId })

test('counts notes per category, without roots or folders', async () => {
  const { counts, total } = summarizePages(await allPages(await connected()))
  expect(counts).toEqual({ projects: 2, areas: 3, resources: 4, archives: 1 })
  expect(total).toBe(10)
})

test('finds the notes outside PARA', async () => {
  const { unorganized } = summarizePages(await allPages(await connected()))
  expect(unorganized.map(({ id }) => id)).toEqual(FIRST_NOTES)
})

test('counts nested notes in the category of their root', () => {
  const pages = [
    page('root', 'Proyectos', null),
    page('folder', 'Oracle', 'root'),
    page('note', 'Plan', 'folder'),
    page('nested', 'Detalle', 'note'),
  ]
  expect(summarizePages(pages).counts.projects).toBe(2)
})

test('a top-level page that is not a category is a note outside PARA', () => {
  expect(nextScope([page('diary', 'Diario', null)])).toEqual(['diary'])
})

test('reads the category from a path', () => {
  expect(categoryOfPath('Projects / Maratón 2027')).toBe('projects')
  expect(categoryOfPath('áreas / Salud')).toBe('areas')
  expect(categoryOfPath('Inbox')).toBeNull()
})

test('sends at most 50 notes to analyze', () => {
  const pages = Array.from({ length: 60 }, (_, i) => page(`note-${i}`, `Nota ${i}`, 'database'))
  expect(nextScope(pages)).toHaveLength(50)
})

test('has nothing to analyze when everything is organized', () => {
  expect(nextScope([page('root', 'Áreas', null), page('folder', 'Salud', 'root')])).toEqual([])
})
