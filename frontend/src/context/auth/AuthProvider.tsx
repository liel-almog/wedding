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
  if (!publishableKey) {
    return <AuthUnavailablePage />
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/login"
      // Signing out ends in the admin area. RedirectToSignIn also uses this URL
      // when the client has signed-in sessions but none is current, so it must
      // not be the guest home.
      afterSignOutUrl="/login"
      appearance={appearance}
    >
      {children}
    </ClerkProvider>
  )
}
