import { createFileRoute } from '@tanstack/react-router'
import { AdminHomePage } from '#/pages/AdminHomePage/AdminHomePage'

export const Route = createFileRoute('/_auth/admin/')({
  component: AdminHomePage,
})
