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

// In Safari, Clerk finishes sign-in with a full page load to extend its cookie.
// It clears the session to `undefined` just before leaving, so swiping back can
// restore a frozen page that stays blank wherever auth is checked. Reload it, or
// leave for the home page if it is the sign-in page they already finished with.
function ReloadStaleSession() {
  const clerk = useClerk()

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted && clerk.loaded && clerk.session === undefined) {
        if (window.location.pathname === '/login') {
          window.location.replace('/')
        } else {
          window.location.reload()
        }
      }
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
      <ReloadStaleSession />
      {children}
    </ClerkProvider>
  )
}
