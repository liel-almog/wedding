import { useAuth } from '@clerk/react'
import { Register } from '#/features/register/Register'

export function AdminPage() {
  const { sessionId, getToken } = useAuth()
  return sessionId ? (
    <Register key={sessionId} sessionId={sessionId} getToken={getToken} />
  ) : null
}
