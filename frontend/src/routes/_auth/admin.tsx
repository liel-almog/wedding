import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '@clerk/react'
import { Register } from '#/features/register/Register'

export const Route = createFileRoute('/_auth/admin')({ component: Admin })
function Admin() {
  const { sessionId, getToken } = useAuth()
  return sessionId ? (
    <Register sessionId={sessionId} getToken={getToken} />
  ) : null
}
