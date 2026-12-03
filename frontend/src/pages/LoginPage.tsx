import styles from './LoginPage.module.css'
import { ClerkFailed, SignIn } from '@clerk/react'
import { Navigate, getRouteApi } from '@tanstack/react-router'
import { useSignedIn } from '#/context/auth'

const loginRoute = getRouteApi('/login')

export function LoginPage() {
  const { returnTo } = loginRoute.useSearch()
  const isSignedIn = useSignedIn()

  if (isSignedIn) {
    return <Navigate to="/admin" href={returnTo} replace />
  }

  return (
    <section className={styles.login} aria-labelledby="login-title">
      <h1 id="login-title" className="sr-only">
        Sign in to the wedding register
      </h1>
      <div className={styles.form}>
        {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? (
          <>
            <ClerkFailed>
              <p role="alert">
                Sign-in is unavailable. Check your connection and reload this
                page.
              </p>
            </ClerkFailed>
            <SignIn
              routing="hash"
              withSignUp={false}
              forceRedirectUrl={returnTo}
              fallback={<p role="status">Loading secure sign-in…</p>}
            />
          </>
        ) : (
          <p role="alert">
            Sign-in is unavailable until the wedding administrator connects
            Clerk.
          </p>
        )}
      </div>
    </section>
  )
}
