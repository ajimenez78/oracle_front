import { ApiError, type ErrorCode } from '@/lib/api/types'

const GENERIC_MESSAGE = 'Algo ha fallado. Inténtalo de nuevo.'

const MESSAGES: Partial<Record<ErrorCode, string>> = {
  unauthorized: 'La sesión ha terminado. Vuelve a conectar Notion.',
  not_found: 'No hemos encontrado lo que buscas.',
  change_already_applied: 'Estos cambios ya se aplicaron. Consulta Actividad.',
  unsupported_move: 'Notion no permite este movimiento.',
  undo_conflict: 'No se ha deshecho nada: algunas notas se movieron después.',
  already_undone: 'Estos cambios ya se habían deshecho.',
  notion_error: 'Notion no responde. Inténtalo de nuevo en unos minutos.',
  analysis_failed: 'No hemos podido completar el análisis.',
}

export const errorMessage = (error: unknown) =>
  (error instanceof ApiError && MESSAGES[error.code]) || GENERIC_MESSAGE
