import { ClerkProvider, useAuth } from '@clerk/react'
import type { PropsWithChildren } from 'react'
import { AuthContext } from './auth'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const appearance = {
  elements: {
    logoBox: 'hidden',
    rootBox: 'w-full',
    cardBox: 'w-full max-w-full',
    headerTitle: {
      fontFamily: 'var(--font-serif)',
      fontSize: 'var(--text-section)',
      fontWeight: 400,
      lineHeight: 'var(--text-section--line-height)',
      letterSpacing: 'var(--text-section--letter-spacing)',
    },
  },
  variables: {
    colorPrimary: 'var(--color-primary)',
    colorPrimaryForeground: 'var(--color-primary-foreground)',
    colorForeground: 'var(--color-foreground)',
    colorMuted: 'var(--color-muted)',
    colorMutedForeground: 'var(--color-muted-foreground)',
    colorBackground: 'var(--color-card)',
    colorNeutral: 'var(--color-foreground)',
    colorBorder: 'var(--color-input)',
    colorShadow: 'var(--color-foreground)',
    colorInput: 'var(--color-card)',
    colorInputForeground: 'var(--color-foreground)',
    colorRing: 'var(--color-ring)',
    colorDanger: 'var(--color-destructive)',
    colorSuccess: 'var(--color-success)',
    colorWarning: 'var(--color-gold)',
    borderRadius: '0.45rem',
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
