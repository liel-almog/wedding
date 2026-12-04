import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedRoute } from '#/components/auth/AuthenticatedRoute'

// Pathless layout: every route under _auth/ waits for Clerk and needs a session.
export const Route = createFileRoute('/_auth')({
  component: AuthenticatedRoute,
})
