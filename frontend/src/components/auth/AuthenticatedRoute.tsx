import { ClerkLoaded, ClerkLoading, RedirectToSignIn, Show } from '@clerk/react'
import { Outlet } from '@tanstack/react-router'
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

// Show treats a pending session (unfinished sign-in tasks) as signed out.
function SessionGuard() {
  return (
    <>
      <Show when={'signed-out'}>
        <RedirectToSignIn />
      </Show>
      <Show when={'signed-in'}>
        <Outlet />
      </Show>
    </>
  )
}
