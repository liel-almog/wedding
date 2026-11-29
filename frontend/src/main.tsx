import { ClerkProvider, useAuth } from '@clerk/react'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { getRouter } from './router'

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
function Session({ signedIn, ready }: { signedIn: boolean; ready: boolean }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: false } },
      }),
  )
  const [router] = useState(() => getRouter({ isSignedIn: signedIn, ready }))
  useEffect(() => () => client.clear(), [client])
  return (
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
function ConnectedApp() {
  const { isSignedIn, isLoaded, sessionId } = useAuth()
  return (
    <Session
      key={isLoaded ? (sessionId ?? 'public') : 'loading'}
      signedIn={!!isSignedIn}
      ready={isLoaded}
    />
  )
}
createRoot(document.getElementById('app')!).render(
  key ? (
    <ClerkProvider
      publishableKey={key}
      signInUrl="/login"
      afterSignOutUrl="/"
      appearance={{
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
      }}
    >
      <ConnectedApp />
    </ClerkProvider>
  ) : (
    <Session signedIn={false} ready />
  ),
)
