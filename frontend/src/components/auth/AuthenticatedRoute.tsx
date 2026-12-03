import { Navigate, Outlet, useLocation } from '@tanstack/react-router'
import { useSignedIn } from '#/context/auth'

export function AuthenticatedRoute() {
  const isSignedIn = useSignedIn()
  const returnTo = useLocation({ select: (location) => location.href })

  if (!isSignedIn) {
    return <Navigate to="/login" search={{ returnTo }} replace />
  }

  return <Outlet />
}
