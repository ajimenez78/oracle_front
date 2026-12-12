import { Archive, BookOpen, Folder, Layers, type LucideIcon } from 'lucide-react'
import { CATEGORIES, CATEGORY_LABELS, type Category, type CategoryCounts } from '@/lib/para'
import { formatNotes } from '@/lib/format'
import { cn } from '@/lib/utils'

const ICONS: Record<Category, LucideIcon> = {
  projects: Folder,
  areas: Layers,
  resources: BookOpen,
  archives: Archive,
}

interface ParaCardsProps {
  counts: CategoryCounts
  variant: 'row' | 'grid'
}

export function ParaCards({ counts, variant }: ParaCardsProps) {
  const isRow = variant === 'row'

  return (
    <ul className={cn('grid grid-cols-2 gap-3', isRow ? 'lg:grid-cols-4' : 'gap-5')}>
      {CATEGORIES.map((category) => {
        const Icon = ICONS[category]
        return (
          <li
            key={category}
            className={cn('flex items-center gap-4 rounded-xl border bg-card px-4 md:px-9', isRow ? 'py-4' : 'py-9')}
          >
            {isRow && <Icon className="size-8 shrink-0 stroke-[1.5]" aria-hidden />}
            <div>
              <h3 className={cn('font-semibold', isRow ? 'text-lg' : 'text-xl md:text-2xl')}>
                {CATEGORY_LABELS[category]}
              </h3>
              <p className="text-muted-foreground">{formatNotes(counts[category])}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
