import type { Page } from '@/lib/api/types'

export type Category = 'projects' | 'areas' | 'resources' | 'archives'
export type CategoryCounts = Record<Category, number>

export const CATEGORIES: Category[] = ['projects', 'areas', 'resources', 'archives']

export const CATEGORY_LABELS: Record<Category, string> = {
  projects: 'Proyectos',
  areas: 'Áreas',
  resources: 'Recursos',
  archives: 'Archivos',
}

/** Most pages the API accepts in one analysis. */
export const MAX_SCOPE = 50

/** The contract has no category, so it comes from the first segment of the path. */
export function categoryOfPath(path: string): Category | null {
  const root = path.split('/')[0].trim().toLowerCase()
  return CATEGORIES.find((category) => root === category || root === CATEGORY_LABELS[category].toLowerCase()) ?? null
}

/** Roots are top-level pages named like a category; their children are folders, and the rest are notes. */
export function summarizePages(pages: Page[]) {
  const pagesById = new Map(pages.map((page) => [page.id, page]))
  const parentOf = (page: Page) => (page.parentId ? pagesById.get(page.parentId) : undefined)
  const rootCategory = (page: Page) => (page.parentId ? null : categoryOfPath(page.title))

  const categoryOf = (page: Page): Category | null => {
    const parent = parentOf(page)
    return parent ? categoryOf(parent) : rootCategory(page)
  }
  const isFolder = (page: Page) => {
    const parent = parentOf(page)
    return parent !== undefined && rootCategory(parent) !== null
  }

  const counts: CategoryCounts = { projects: 0, areas: 0, resources: 0, archives: 0 }
  const unorganized: Page[] = []
  for (const page of pages) {
    if (rootCategory(page) || isFolder(page)) continue
    const category = categoryOf(page)
    if (category) counts[category] += 1
    else unorganized.push(page)
  }

  const total = CATEGORIES.reduce((sum, category) => sum + counts[category], 0)
  return { counts, total, unorganized }
}

export const nextScope = (pages: Page[]) =>
  summarizePages(pages)
    .unorganized.slice(0, MAX_SCOPE)
    .map((page) => page.id)
