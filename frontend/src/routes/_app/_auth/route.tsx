import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedRoute } from '#/components/auth/AuthenticatedRoute'

export const Route = createFileRoute('/_app/_auth')({
  component: AuthenticatedRoute,
})
