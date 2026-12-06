import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '#/components/layout/DashboardLayout'

export const Route = createFileRoute('/_auth/_dashboard')({
  component: DashboardLayout,
})
