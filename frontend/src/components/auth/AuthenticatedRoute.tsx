import {
  ClerkFailed,
  ClerkLoaded,
  ClerkLoading,
  RedirectToSignIn,
  Show,
} from '@clerk/react'
import { Outlet } from '@tanstack/react-router'
import { Spinner } from '#/components/ui/spinner'
import { AuthUnavailablePage } from '#/pages/AuthUnavailablePage'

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
        <RedirectToSignIn />
      </Show>
      <Show when="signed-in">
        <Outlet />
      </Show>
    </>
  )
}
