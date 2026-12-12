import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function AnalysisProgress() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-12 text-center">
      <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden />
      <p className="text-xl font-semibold">Analizando tus notas</p>
      <p className="text-muted-foreground">La IA prepara una propuesta. No cambia nada en Notion.</p>
    </div>
  )
}

interface AnalysisErrorProps {
  message: string
  onRetry: () => void
  isRetrying: boolean
}

export function AnalysisError({ message, onRetry, isRetrying }: AnalysisErrorProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <p role="alert" className="text-lg">
        {message}
      </p>
      <Button size="lg" onClick={onRetry} disabled={isRetrying}>
        Reintentar
      </Button>
    </div>
  )
}
