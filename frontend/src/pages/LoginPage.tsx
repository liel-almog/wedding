import styles from './LoginPage.module.css'
import { ClerkFailed, SignIn, useAuth } from '@clerk/react'
import { Navigate, getRouteApi } from '@tanstack/react-router'

const loginRoute = getRouteApi('/login')

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const appearance = {
  options: { socialButtonsVariant: 'blockButton' as const },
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
  const { returnTo } = loginRoute.useSearch()
  const { isSignedIn } = useAuth()

  if (isSignedIn) {
    return <Navigate to="/admin" href={returnTo} replace />
  }

  return (
    <section className={styles.login} aria-labelledby="login-title">
      <h1 id="login-title" className="sr-only">
        Sign in to the wedding register
      </h1>
      <div className="min-h-80 min-w-0">
        {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? (
          <>
            <ClerkFailed>
              <p
                className="rounded-panel border border-divider bg-canvas p-6 shadow-panel"
                role="alert"
              >
                Sign-in is unavailable. Check your connection and reload this
                page.
              </p>
            </ClerkFailed>
            <SignIn
              appearance={appearance}
              routing="hash"
              withSignUp={false}
              forceRedirectUrl={returnTo}
              fallback={
                <p
                  className="rounded-panel border border-divider bg-canvas p-6 shadow-panel"
                  role="status"
                >
                  Loading secure sign-in…
                </p>
              }
            />
          </>
        ) : (
          <p
            className="rounded-panel border border-divider bg-canvas p-6 shadow-panel"
            role="alert"
          >
            Sign-in is unavailable until the wedding administrator connects
            Clerk.
          </p>
        )}
      </div>
    </section>
  )
}
