import styles from '#/components/styles/login.module.css'
import { ClerkFailed, SignIn } from '@clerk/react'
import { redirect, createFileRoute } from '@tanstack/react-router'

function destination(value: unknown) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    /[\\\s]/.test(value)
  )
    return '/admin'
  try {
    const url = new URL(value, window.location.origin)
    if (
      url.origin === window.location.origin &&
      ['/', '/admin'].includes(url.pathname)
    )
      return url.pathname + url.search + url.hash
  } catch {
    /* Use the register when the return address is malformed. */
  }
  return '/admin'
}
export const Route = createFileRoute('/login')({
  validateSearch: (search): { returnTo?: string } => ({
    returnTo: destination(search.returnTo),
  }),
  beforeLoad: ({ context, search }) => {
    if (context.isSignedIn)
      throw redirect({ href: search.returnTo ?? '/admin', replace: true })
  },
  component: Login,
})
function Login() {
  const { returnTo } = Route.useSearch()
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
