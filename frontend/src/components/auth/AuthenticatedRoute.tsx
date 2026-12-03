import { useAuth } from '@clerk/react'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'

export function AuthenticatedRoute() {
  const { isSignedIn } = useAuth()
  const returnTo = useLocation({ select: (location) => location.href })

  if (!isSignedIn) {
    return <Navigate to="/login" search={{ returnTo }} replace />
  }

  return <Outlet />
}
