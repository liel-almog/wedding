import { ClerkProvider, useAuth } from '@clerk/react'
import type { PropsWithChildren } from 'react'
import { AuthContext } from './auth'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const appearance = {
  elements: {
    logoBox: 'hidden',
    rootBox: 'w-full',
    cardBox: 'w-full max-w-full',
  },
  variables: {
    colorPrimary: '#654239',
    colorForeground: '#302a25',
    colorBackground: '#fffcf5',
    borderRadius: '0.45rem',
    fontFamily: 'Geist Variable, sans-serif',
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
