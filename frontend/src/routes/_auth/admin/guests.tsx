import { createFileRoute } from '@tanstack/react-router'
import { GuestListPage } from '#/pages/GuestListPage'

export const Route = createFileRoute('/_auth/admin/guests')({
  component: GuestListPage,
})
