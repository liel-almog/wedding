import { ClerkLoaded, ClerkLoading, useAuth } from '@clerk/react'
import { Navigate, Outlet, useLocation } from '@tanstack/react-router'
import { ClerkStatusNotice } from './ClerkStatusNotice'

export function AuthenticatedRoute() {
  return (
    <>
      <ClerkStatusNotice />
      <ClerkLoading>
        <div
          aria-hidden="true"
          className="my-8 h-64 rounded-panel bg-surface-muted motion-safe:animate-pulse"
        />
      </ClerkLoading>
      <ClerkLoaded>
        <SessionGuard />
      </ClerkLoaded>
    </>
  )
}

// Mounted only after Clerk loads, so a pending session isn't read as signed out.
function SessionGuard() {
  const { isSignedIn } = useAuth()
  const returnTo = useLocation({ select: (location) => location.href })

  if (!isSignedIn) {
    return <Navigate to="/login" search={{ returnTo }} replace />
  }

  return <Outlet />
}
