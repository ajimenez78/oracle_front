import type { Option, Page } from './types'

/** Moving a note here fails with `unsupported_move`. */
export const UNSUPPORTED_DESTINATION_ID = 'folder-library'

/** A note moved here is then moved by somebody else, so undoing it conflicts. */
export const CONFLICT_DESTINATION_ID = 'folder-marketing'
export const CONFLICT_PARENT_ID = 'folder-tools'

/** Places Oracle knows by id. The databases are not pages, so they are not listed. */
export const PATHS: Record<string, string> = {
  'database-work': 'Notas / Trabajo',
  'database-personal': 'Notas / Personal',
  'database-reading': 'Notas / Lecturas',
  'database-inbox': 'Bandeja de entrada',
  'folder-oracle': 'Proyectos / Oracle',
  'folder-exam': 'Proyectos / Examen',
  'folder-marathon': 'Proyectos / Maratón',
  'folder-languages': 'Áreas / Idiomas',
  'folder-health': 'Áreas / Salud',
  'folder-habits': 'Recursos / Hábitos',
  'folder-library': 'Recursos / Biblioteca',
  'folder-language-resources': 'Recursos / Idiomas',
  'folder-tools': 'Recursos / Herramientas',
  'folder-cooking': 'Recursos / Cocina',
  'folder-marketing': 'Recursos / Marketing',
  'folder-home': 'Archivos / Hogar',
}

const page = (id: string, title: string, parentId: string | null): Page => ({
  id,
  title,
  url: `https://www.notion.so/${id}`,
  parentId,
})

const ROOTS = [
  page('root-projects', 'Proyectos', null),
  page('root-areas', 'Áreas', null),
  page('root-resources', 'Recursos', null),
  page('root-archives', 'Archivos', null),
]

const FOLDERS = Object.entries(PATHS)
  .filter(([id]) => id.startsWith('folder-'))
  .map(([id, path]) => {
    const [rootTitle, title] = path.split(' / ')
    return page(id, title, ROOTS.find((root) => root.title === rootTitle)!.id)
  })

const ORGANIZED_NOTES = [
  page('note-roadmap', 'Hoja de ruta', 'folder-oracle'),
  page('note-syllabus', 'Temario', 'folder-exam'),
  page('note-vocabulary', 'Vocabulario pendiente', 'folder-languages'),
  page('note-training', 'Plan de entrenamiento', 'folder-health'),
  page('note-menu', 'Menú semanal', 'folder-health'),
  page('note-para', 'Método PARA', 'folder-habits'),
  page('note-notion', 'Guía de Notion', 'folder-tools'),
  page('note-flour', 'Tipos de harina', 'folder-cooking'),
  page('note-launches', 'Ejemplos de lanzamiento', 'folder-marketing'),
  page('note-contract', 'Contrato antiguo', 'folder-home'),
]

const NOTES_TO_ORGANIZE = [
  page('note-launch', 'Plan de lanzamiento', 'database-work'),
  page('note-english', 'Mejorar mi inglés', 'database-personal'),
  page('note-book', 'Resumen de un libro', 'database-reading'),
  page('note-marathon', 'Preparar una maratón', 'database-personal'),
  page('note-checkup', 'Revisión médica anual', 'database-personal'),
  page('note-shortcuts', 'Atajos de teclado', 'database-work'),
  page('note-bread', 'Recetas de pan', 'database-personal'),
  page('note-moving', 'Mudanza 2025', 'database-personal'),
]

export const INITIAL_PAGES = [...ROOTS, ...FOLDERS, ...ORGANIZED_NOTES, ...NOTES_TO_ORGANIZE]

/** Written by the user after the first batch is applied. */
export const LATER_PAGES = [
  page('note-routine', 'Rutina de inglés', 'database-inbox'),
  page('note-ideas', 'Ideas para el lanzamiento', 'database-inbox'),
]

const option = (destinationId: string, reason: string): Option => ({
  destinationId,
  path: PATHS[destinationId],
  reason,
})

/** Options by page id. The first one is the suggested one. */
export const SUGGESTIONS: Record<string, Option[]> = {
  'note-launch': [option('folder-oracle', 'Objetivo con fecha')],
  'note-english': [
    option('folder-languages', 'Práctica continua'),
    option('folder-exam', 'Objetivo con fecha'),
    option('folder-language-resources', 'Solo consulta'),
  ],
  'note-book': [
    option('folder-habits', 'Material de consulta'),
    option('folder-library', 'Colección de lecturas'),
  ],
  'note-marathon': [option('folder-marathon', 'Objetivo con fecha')],
  'note-checkup': [option('folder-health', 'Responsabilidad continua')],
  'note-shortcuts': [option('folder-tools', 'Solo consulta')],
  'note-bread': [option('folder-cooking', 'Material de consulta')],
  'note-moving': [option('folder-home', 'Proyecto terminado')],
  'note-routine': [
    option('folder-languages', 'Sigue tu criterio: práctica continua'),
    option('folder-language-resources', 'Solo consulta'),
  ],
  'note-ideas': [
    option('folder-oracle', 'Relacionado con un proyecto activo'),
    option('folder-marketing', 'Material de referencia'),
  ],
}
