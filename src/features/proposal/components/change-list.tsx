import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { DestinationSelect } from '@/components/destination-select'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import type { Change } from '@/lib/api/types'
import { selectedOption, type Decision, type Decisions } from '@/lib/review'

const COLLAPSED_COUNT = 3

interface ChangeListProps {
  changes: Change[]
  decisions: Decisions
  isEditing: boolean
  onDecide: (changeId: string, decision: Partial<Decision>) => void
}

export function ChangeList({ changes, decisions, isEditing, onDecide }: ChangeListProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const visibleChanges = isExpanded || isEditing ? changes : changes.slice(0, COLLAPSED_COUNT)

  return (
    <section className="flex flex-col rounded-xl border bg-card p-5 md:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold md:text-3xl">
          {changes.length} {changes.length === 1 ? 'cambio propuesto' : 'cambios propuestos'}
        </h2>
        {changes.length > COLLAPSED_COUNT && !isEditing && (
          <Button variant="link" className="px-0 text-lg underline" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? 'Ver menos' : 'Ver todos'}
          </Button>
        )}
      </div>

      <ul className="my-3 divide-y">
        {visibleChanges.map((change) => {
          const { included, destinationId } = decisions[change.id]
          return (
            <li key={change.id} className="flex items-start gap-5 py-5">
              <Checkbox
                className="mt-1 size-7 [&_svg]:size-5!"
                aria-label={`Incluir ${change.title}`}
                checked={included}
                onCheckedChange={(checked) => onDecide(change.id, { included: checked })}
              />
              <div className={included ? 'min-w-0 flex-1' : 'min-w-0 flex-1 opacity-50'}>
                <h3 className="text-xl font-semibold">{change.title}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-lg text-muted-foreground">
                  {change.from.path}
                  <ArrowRight className="size-4" aria-label="a" />
                  {selectedOption(change, decisions).path}
                </p>
                {isEditing && change.options.length > 1 && (
                  <div className="mt-3 max-w-sm">
                    <DestinationSelect
                      change={change}
                      value={destinationId}
                      onChange={(next) => onDecide(change.id, { destinationId: next })}
                    />
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-auto text-muted-foreground">Puedes excluir cualquier movimiento.</p>
    </section>
  )
}
