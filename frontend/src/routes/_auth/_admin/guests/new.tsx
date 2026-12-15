import { createFileRoute } from '@tanstack/react-router'
import { NewGuestPage } from '#/pages/NewGuestPage'

export const Route = createFileRoute('/_auth/_admin/guests/new')({
  component: NewGuestPage,
})
