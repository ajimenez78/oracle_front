import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { Change } from '@/lib/api/types'
import type { Decision, Decisions } from '@/lib/review'

interface DoubtCardProps {
  /** Changes with several options. Never empty. */
  doubts: Change[]
  decisions: Decisions
  onDecide: (changeId: string, decision: Partial<Decision>) => void
}

export function DoubtCard({ doubts, decisions, onDecide }: DoubtCardProps) {
  const [index, setIndex] = useState(0)
  const change = doubts[index]

  return (
    <section className="rounded-xl border bg-card p-5 md:p-7">
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-lg bg-secondary px-3 py-1.5 font-semibold text-secondary-foreground">
          Una duda, contigo
        </span>
        {doubts.length > 1 && (
          <div className="flex items-center gap-1 text-muted-foreground">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Duda anterior"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              <ChevronLeft />
            </Button>
            {index + 1} de {doubts.length}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Duda siguiente"
              disabled={index === doubts.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>

      <h2 className="mt-3 text-2xl font-bold md:text-3xl">¿Cómo usas esta nota?</h2>
      <p className="mt-2 text-xl font-semibold">{change.title}</p>
      <p className="mt-3 text-muted-foreground">Elige el destino que tenga sentido para ti.</p>

      <RadioGroup
        key={change.id}
        className="mt-4 gap-3"
        aria-label={`Destino de ${change.title}`}
        value={decisions[change.id].destinationId}
        onValueChange={(destinationId) => onDecide(change.id, { destinationId: String(destinationId) })}
      >
        {change.options.map((option) => (
          <label
            key={option.destinationId}
            className="flex cursor-pointer items-center gap-5 rounded-xl border px-5 py-3 transition-colors has-data-checked:border-primary has-data-checked:bg-secondary"
          >
            <RadioGroupItem value={option.destinationId} className="size-5 *:data-[slot=radio-group-indicator]:size-5" />
            <span>
              <span className="block text-lg font-semibold">{option.path}</span>
              <span className="block text-muted-foreground">{option.reason}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
    </section>
  )
}
