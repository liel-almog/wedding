import { createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { AppLayout } from '#/components/layout/AppLayout'
import { NotFoundPage } from '#/pages/NotFoundPage'
import '#/styles.css'

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: AppLayout,
  notFoundComponent: NotFoundPage,
})
