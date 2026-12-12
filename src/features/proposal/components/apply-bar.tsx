import { Button } from '@/components/ui/button'
import { formatChanges } from '@/lib/format'

interface ApplyBarProps {
  approvedCount: number
  isApplying: boolean
  isEditing: boolean
  onToggleEdit: () => void
  onApply: () => void
}

export function ApplyBar({ approvedCount, isApplying, isEditing, onToggleEdit, onApply }: ApplyBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card px-5 py-4 md:px-8">
      <Button variant="link" className="px-0 text-lg text-foreground underline" onClick={onToggleEdit}>
        {isEditing ? 'Terminar edición' : 'Editar propuesta'}
      </Button>
      <p className="text-lg text-muted-foreground">Podrás deshacer los cambios.</p>
      <Button
        className="h-13 w-full rounded-xl px-11 text-xl sm:w-auto"
        onClick={onApply}
        disabled={approvedCount === 0 || isApplying}
      >
        {isApplying ? 'Aplicando' : `Aplicar ${formatChanges(approvedCount)}`}
      </Button>
    </div>
  )
}
