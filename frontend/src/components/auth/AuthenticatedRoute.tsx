import { Spinner } from '#/components/ui/spinner'
import { AuthUnavailablePage } from '#/pages/AuthUnavailablePage'
import {
  ClerkFailed,
  ClerkLoaded,
  ClerkLoading,
  Show,
} from '@clerk/react'
import { Navigate, Outlet } from '@tanstack/react-router'

// Renders no layout of its own, only a spinner while Clerk loads, then
// sends signed-out visitors straight to /login inside the app.
export function AuthenticatedRoute() {
  return (
    <>
      <ClerkFailed>
        <AuthUnavailablePage />
      </ClerkFailed>
      <ClerkLoading>
        <Spinner className="size-8 text-primary" />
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
        <Navigate
          to="/login"
          search={{ redirect_url: window.location.href }}
          replace
        />
      </Show>
      <Show when="signed-in">
        <Outlet />
      </Show>
    </>
  )
}
