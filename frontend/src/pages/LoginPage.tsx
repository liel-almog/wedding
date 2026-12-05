import { ClerkStatusNotice } from '#/components/auth/ClerkStatusNotice'
import { ClerkLoaded, ClerkLoading, Show, SignIn } from '@clerk/react'
import { Navigate } from '@tanstack/react-router'
import type { ClerkAppearanceTheme } from '@clerk/shared/types'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const appearance: ClerkAppearanceTheme = {
  options: { socialButtonsVariant: 'blockButton' },
  elements: {
    logoBox: 'hidden',
    rootBox: 'w-full',
    cardBox:
      'w-full max-w-full rounded-panel border border-divider shadow-panel',
    card: 'min-w-0 rounded-none px-5 shadow-none sm:px-8',
    headerTitle: 'font-display text-sub-heading',
    socialButtons: 'grid-cols-1',
    socialButtonsBlockButton: `min-h-11 rounded-control border border-primary-outline bg-canvas text-primary-outline shadow-none hover:bg-preview ${focusRing}`,
    formFieldInput: `min-h-11 rounded-field border border-control-border bg-canvas shadow-none aria-invalid:border-danger ${focusRing}`,
    formButtonPrimary: `min-h-11 rounded-control bg-primary px-layout-md py-button-block text-button text-canvas shadow-none before:hidden hover:bg-primary-deep ${focusRing}`,
  },
}

export function LoginPage() {
  return (
    <section
      className="mx-auto max-w-md py-[clamp(2rem,7vh,var(--spacing-layout-section))]"
      aria-labelledby="login-title"
    >
      <ClerkStatusNotice />
      <h1 id="login-title" className="sr-only">
        Sign in to the wedding register
      </h1>
      <div className="min-h-80 min-w-0">
        <ClerkLoading>
          <div
            aria-hidden="true"
            className="h-80 rounded-panel bg-surface-muted motion-safe:animate-pulse"
          />
        </ClerkLoading>
        <ClerkLoaded>
          <Show when="signed-in">
            <Navigate to="/admin" replace />
          </Show>
          <Show when="signed-out">
            <SignIn
              appearance={appearance}
              routing="hash"
              withSignUp={false}
              forceRedirectUrl="/admin"
            />
          </Show>
        </ClerkLoaded>
      </div>
    </section>
  )
}
