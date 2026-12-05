import { ClerkFailed, ClerkLoaded, ClerkLoading, Show } from '@clerk/react'
import { Navigate, Outlet } from '@tanstack/react-router'
import { Logo } from '#/components/layout/Logo'
import { AuthUnavailablePage } from '#/pages/AuthUnavailablePage'

// Renders no layout of its own: while Clerk loads it shows only a centred
// logo, then sends signed-out visitors straight to /login inside the app.
export function AuthenticatedRoute() {
  return (
    <>
      <ClerkFailed>
        <AuthUnavailablePage />
      </ClerkFailed>
      <ClerkLoading>
        <div role="status" className="grid place-items-center">
          <Logo className="h-12 w-16 motion-safe:animate-pulse" />
          <span className="sr-only">Loading…</span>
        </div>
      </ClerkLoading>
      <ClerkLoaded>
        <SessionGuard />
      </ClerkLoaded>
    </>
  )
}

// Mounted only after Clerk loads, so a pending session isn't read as signed out.
function SessionGuard() {
  return (
    <>
      <Show when="signed-out">
        <Navigate to="/login" replace />
      </Show>
      <Show when="signed-in">
        <Outlet />
      </Show>
    </>
  )
}
