import { ParaCards } from '@/components/para-cards'
import { usePages } from '@/hooks/use-pages'
import { formatNotes } from '@/lib/format'
import { summarizePages } from '@/lib/para'

export function OrganizationPage() {
  const { counts, total } = summarizePages(usePages())

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Tu organización</h1>
        <p className="mt-3 text-lg text-muted-foreground md:text-2xl">{formatNotes(total)} organizadas con PARA.</p>
      </div>
      <ParaCards counts={counts} variant="grid" />
    </div>
  )
}
