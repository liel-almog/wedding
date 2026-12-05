import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedRoute } from '#/components/auth/AuthenticatedRoute'

// Every page under /admin is behind the Clerk session guard.
export const Route = createFileRoute('/_dashboard/admin')({
  component: AuthenticatedRoute,
})
