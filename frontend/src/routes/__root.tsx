import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { GlobalContext } from '#/context/GlobalContext'
import { Toaster } from '#/components/ui/toast'
import '#/styles.css'

interface RootRouteContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RootRouteContext>()({
  component: RootLayout,
})

// The providers live inside the router, so Clerk can navigate with it.
function RootLayout() {
  const { queryClient } = Route.useRouteContext()

  return (
    <GlobalContext queryClient={queryClient}>
      <div className="flex size-full flex-col items-center justify-center">
        <Outlet />
        <Toaster />
        {import.meta.env.DEV && (
          <TanStackDevtools
            config={{ position: 'bottom-right', triggerHidden: true }}
            plugins={[
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        )}
      </div>
    </GlobalContext>
  )
}
