import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Change } from '@/lib/api/types'

interface DestinationSelectProps {
  change: Change
  value: string
  onChange: (destinationId: string) => void
}

export function DestinationSelect({ change, value, onChange }: DestinationSelectProps) {
  const items = change.options.map((option) => ({ value: option.destinationId, label: option.path }))

  return (
    <Select items={items} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label={`Destino de ${change.title}`} className="w-full bg-card text-base data-[size=default]:h-10">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
