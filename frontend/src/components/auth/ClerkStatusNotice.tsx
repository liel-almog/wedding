import { ClerkDegraded, ClerkFailed } from '@clerk/react'
import { AuthUnavailablePage } from '#/pages/AuthUnavailablePage'

export function ClerkStatusNotice() {
  return (
    <>
      <ClerkFailed>
        <AuthUnavailablePage />
      </ClerkFailed>
      <ClerkDegraded>
        <p
          className="my-4 rounded-panel border border-divider bg-canvas p-4 shadow-panel"
          role="status"
        >
          Sign-in is having problems. Some features may be slow or unavailable.
        </p>
      </ClerkDegraded>
    </>
  )
}
