import { useRouter } from '@tanstack/react-router'
import type { ClerkProviderProps } from '@clerk/react'
import { ClerkProvider, useClerk } from '@clerk/react'
import { useEffect } from 'react'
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

// Swiping back in Safari can restore a page frozen before sign-in finished:
// - /login may still show its form, so always reload it to check the session.
// - Any page may be blank, because Clerk clears the session to `undefined` just
//   before the full page load that extends its Safari cookie.
function ReloadRestoredPage() {
  const clerk = useClerk()

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return

      const isLogin = window.location.pathname === '/login'
      const isSessionStuck = clerk.loaded && clerk.session === undefined
      if (isLogin || isSessionStuck) window.location.reload()
    }

    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [clerk])

  return null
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
      afterSignOutUrl="/"
      appearance={appearance}
      // Leaving sign-in should replace the form so Back skips it.
      routerPush={(to) => router.navigate({ href: to })}
      routerReplace={(to) => router.navigate({ href: to, replace: true })}
    >
      <ReloadRestoredPage />
      {children}
    </ClerkProvider>
  )
}
