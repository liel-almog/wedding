import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { GlobalContext } from './context/GlobalContext'
import { NotFoundPage } from './pages/NotFoundPage'

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: false } },
  })

  return createRouter({
    routeTree,
    context: { queryClient },
    Wrap: ({ children }) => (
      <GlobalContext queryClient={queryClient}>{children}</GlobalContext>
    ),
    scrollRestoration: true,
    scrollToTopSelectors: ['#main'],
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultNotFoundComponent: NotFoundPage,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
