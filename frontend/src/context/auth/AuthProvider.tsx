import { ClerkProvider, useAuth } from '@clerk/react'
import type { PropsWithChildren } from 'react'
import { AuthContext } from './auth'
import type { ClerkProviderProps } from '@clerk/react'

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

function ResolvedAuthProvider({ children }: PropsWithChildren) {
  const { isSignedIn, isLoaded, sessionId } = useAuth()

  // Resolve the initial session before mounting any route content.
  if (!isLoaded) return null

  // Reset local UI state when the active session changes.
  return (
    <AuthContext key={sessionId ?? 'public'} value={!!isSignedIn}>
      {children}
    </AuthContext>
  )
}

export function AuthProvider({ children }: PropsWithChildren) {
  if (!publishableKey) {
    return <AuthContext value={false}>{children}</AuthContext>
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/login"
      afterSignOutUrl="/"
      appearance={appearance}
    >
      <ResolvedAuthProvider>{children}</ResolvedAuthProvider>
    </ClerkProvider>
  )
}
