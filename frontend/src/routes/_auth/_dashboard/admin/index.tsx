import { createFileRoute } from '@tanstack/react-router'
import { AdminPage } from '#/pages/AdminPage'

export const Route = createFileRoute('/_auth/_dashboard/admin/')({
  component: AdminPage,
})
