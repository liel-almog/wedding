import { ClerkStatusNotice } from '#/components/auth/ClerkStatusNotice'
import { Logo } from '#/components/layout/Logo'
import { Spinner } from '#/components/ui/spinner'
import {
  ClerkFailed,
  ClerkLoaded,
  ClerkLoading,
  Show,
  SignIn,
  useAuth,
} from '@clerk/react'
import type { ClerkAppearanceTheme } from '@clerk/shared/types'
import { Link, Navigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'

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

// Shows the sign-in screen only when there is a form to fill in. Otherwise a
// spinner covers loading, finishing sign-in and redirecting. Safari can also
// restore this page mid-sign-in on Back, so it must never look half empty.
export function LoginPage() {
  const { isLoaded } = useAuth()

  return (
    <>
      <ClerkFailed>
        <SignInScreen />
      </ClerkFailed>
      <ClerkLoading>
        <Spinner className="size-8 text-primary" />
      </ClerkLoading>
      <ClerkLoaded>
        {/* Show renders nothing, not even its fallback, mid-sign-in. */}
        {!isLoaded && <Spinner className="size-8 text-primary" />}
        <Show
          when="signed-out"
          fallback={<Spinner className="size-8 text-primary" />}
        >
          <SignInScreen />
        </Show>
        <SignedInRedirect />
      </ClerkLoaded>
    </>
  )
}

// Someone already signed in when this page opens has usually come here with Back,
// so they go to the home page. Signing in here goes to the admin area, including
// the return from Google or Microsoft, which can arrive already signed in.
function SignedInRedirect() {
  const { isSignedIn } = useAuth()
  const [cameBack] = useState(
    () =>
      isSignedIn === true && !window.location.hash.startsWith('#/sso-callback'),
  )

  return (
    <Show when="signed-in">
      <Navigate to={cameBack ? '/' : '/admin'} replace />
    </Show>
  )
}

// No header: just the sign-in card, centred. m-auto inside a scrolling flex
// column keeps the top reachable when the card is taller than the screen.
function SignInScreen() {
  return (
    <main
      id="main"
      className="flex h-dvh w-full flex-col overflow-y-auto px-layout-md"
    >
      <section
        className="m-auto w-full max-w-md py-layout-xl"
        aria-labelledby="login-title"
      >
        <Logo className="mx-auto mb-layout-lg h-10 w-14" />
        <ClerkStatusNotice />
        <h1 id="login-title" className="sr-only">
          Sign in to the wedding register
        </h1>
        <div className="min-h-80 min-w-0">
          <Show when="signed-out">
            <SignIn
              appearance={appearance}
              routing="hash"
              withSignUp={false}
              fallbackRedirectUrl="/admin"
            />
          </Show>
        </div>
        <div className="mt-layout-md text-center">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1 text-caption text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to the wedding site
          </Link>
        </div>
      </section>
    </main>
  )
}
