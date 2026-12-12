const pluralize = (count: number, singular: string, plural: string) => `${count} ${count === 1 ? singular : plural}`

export const formatNotes = (count: number) => pluralize(count, 'nota', 'notas')
export const formatChanges = (count: number) => pluralize(count, 'cambio', 'cambios')
