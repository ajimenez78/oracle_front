import { DestinationSelect } from '@/components/destination-select'
import { Checkbox } from '@/components/ui/checkbox'
import type { Change } from '@/lib/api/types'
import { selectedOption, type Decision, type Decisions } from '@/lib/review'

interface NoteCardProps {
  change: Change
  url?: string
  decisions: Decisions
  onDecide: (changeId: string, decision: Partial<Decision>) => void
}

export function NoteCard({ change, url, decisions, onDecide }: NoteCardProps) {
  const { included, destinationId } = decisions[change.id]

  return (
    <li className="rounded-xl border p-5">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-semibold">{change.title}</h3>
        <Checkbox
          className="mt-1 size-6 [&_svg]:size-4!"
          aria-label={`Incluir ${change.title}`}
          checked={included}
          onCheckedChange={(checked) => onDecide(change.id, { included: checked })}
        />
      </div>
      <p className="text-muted-foreground">Notion · {change.from.path}</p>
      <p className="mt-4 mb-1.5 font-semibold">Destino sugerido</p>
      <DestinationSelect
        change={change}
        value={destinationId}
        onChange={(next) => onDecide(change.id, { destinationId: next })}
      />
      <p className="mt-2 text-primary">{selectedOption(change, decisions).reason}.</p>
      {url && (
        <a href={url} target="_blank" rel="noreferrer" className="mt-1 inline-block underline">
          Ver original
        </a>
      )}
    </li>
  )
}
