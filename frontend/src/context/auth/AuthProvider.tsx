import { useRouter } from '@tanstack/react-router'
import type { ClerkProviderProps } from '@clerk/react'
import { ClerkProvider } from '@clerk/react'
import type { PropsWithChildren } from 'react'
import { AuthUnavailablePage } from '#/pages/AuthUnavailablePage'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const appearance: ClerkProviderProps['appearance'] = {
  cssLayerName: 'clerk',
  variables: {
    colorPrimary: 'var(--color-primary)',
    colorPrimaryForeground: 'var(--color-canvas)',
    colorForeground: 'var(--color-ink)',
    colorMuted: 'var(--color-surface-muted)',
    colorMutedForeground: 'var(--color-ink-muted)',
    colorBackground: 'var(--color-canvas)',
    colorNeutral: 'var(--color-ink)',
    colorBorder: 'var(--color-divider)',
    colorInput: 'var(--color-canvas)',
    colorInputForeground: 'var(--color-ink)',
    colorRing: 'var(--color-primary)',
    colorDanger: 'var(--color-danger)',
    colorSuccess: 'var(--color-success)',
    borderRadius: 'var(--radius-control)',
    fontFamily: 'var(--font-sans)',
  },
}

export function AuthProvider({ children }: PropsWithChildren) {
  const router = useRouter()

  if (!publishableKey) {
    return <AuthUnavailablePage />
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/login"
      // Signing out from the admin area ends on the sign-in page.
      afterSignOutUrl="/login"
      appearance={appearance}
      // Clerk navigates through the router instead of loading a new page.
      //
      // Previous version: ClerkProvider without routerPush/routerReplace, and
      // <RedirectToSignIn /> in AuthenticatedRoute. Clerk then loaded /login as
      // a new page (history: home → /admin → /login). Pressing Back, or the
      // previous/next page shortcuts, made the browser restore /admin from its
      // back/forward cache: a frozen snapshot taken after the redirect had
      // already run, so the page was blank and never redirected to sign-in.
      //
      // Now everything stays in one page, so there is no snapshot to restore
      // and /admin redirects again. Clerk still pushes /login instead of
      // replacing /admin, so Back from the sign-in page returns to it.

      routerPush={(to) => router.navigate({ href: to })}
      routerReplace={(to) => router.navigate({ href: to, replace: true })}
    >
      {children}
    </ClerkProvider>
  )
}
