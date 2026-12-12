import { LoaderCircle, Sparkle, Undo2, User } from 'lucide-react'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/lib/error-messages'
import { useConnectNotion } from '../use-connect-notion'
import { NotionIcon } from './notion-icon'

const PROMISES = [
  { icon: Sparkle, text: 'Organización con IA' },
  { icon: User, text: 'Decisiones contigo' },
  { icon: Undo2, text: 'Puedes deshacer' },
]

const authErrorMessage = (error: string) =>
  error === 'access_denied'
    ? 'No has dado acceso a Notion. Puedes intentarlo de nuevo.'
    : 'No hemos podido conectar con Notion. Inténtalo de nuevo.'

/** `authError` is the `error` parameter of the OAuth callback. */
export function ConnectPage({ authError }: { authError?: string }) {
  const connect = useConnectNotion()
  const message = connect.isError ? errorMessage(connect.error) : authError && authErrorMessage(authError)

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-14 px-4 py-10">
        <section className="flex w-full flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
          <NotionIcon className="size-24" />
          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">Conecta tu Notion</h1>
          <p className="mt-4 text-xl text-muted-foreground md:text-3xl">Un orden útil para las notas que ya tienes.</p>
          <p className="mt-8 text-muted-foreground md:text-xl">
            Elige las páginas que quieres organizar. La IA propone y tú decides qué cambia.
          </p>
          {message && !connect.isPending && (
            <p role="alert" className="mt-6 text-destructive">
              {message}
            </p>
          )}
          <Button
            className="mt-8 h-16 w-full max-w-md rounded-xl text-xl"
            onClick={() => connect.mutate()}
            disabled={connect.isPending}
          >
            {connect.isPending && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
            {connect.isPending ? 'Conectando' : 'Conectar Notion'}
          </Button>
          <p className="mt-6 text-muted-foreground md:text-xl">Primero revisas. Después apruebas.</p>
        </section>

        <ul className="flex flex-wrap justify-center gap-x-20 gap-y-6">
          {PROMISES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-5 text-lg font-semibold md:text-xl">
              <Icon className="size-9 stroke-[1.5]" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </main>
      <footer className="px-4 pb-8 text-center text-sm text-muted-foreground">
        Conexión y contenido simulados. Identidad visual provisional.
      </footer>
    </div>
  )
}
