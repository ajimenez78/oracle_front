import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppHeader } from '@/components/app-header'
import { pagesQuery } from '@/hooks/use-pages'
import { ApiError } from '@/lib/api/types'

// Layout of the screens that need a session
export const Route = createFileRoute('/_app')({
  loader: async ({ context }) => {
    try {
      await context.queryClient.ensureQueryData(pagesQuery)
    } catch (error) {
      if (error instanceof ApiError && error.code === 'unauthorized') throw redirect({ to: '/' })
      throw error
    }
  },
  component: AppLayout,
})

function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader connected />
      <main className="mx-auto w-full max-w-384 flex-1 px-4 py-8 md:px-10">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-384 px-4 pb-6 text-sm text-muted-foreground md:px-10">
        Contenido simulado. Identidad visual provisional.
      </footer>
    </div>
  )
}
