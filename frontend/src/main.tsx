import { ClerkProvider, useAuth } from '@clerk/react'
import { useEffect, useRef, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { getRouter } from './router'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
if (!publishableKey) {
  throw new Error('Set VITE_CLERK_PUBLISHABLE_KEY in frontend/.env.local')
}

const router = getRouter()

function navigateFromClerk(to: string, replace: boolean) {
  const url = new URL(to, window.location.href)
  const href =
    url.protocol === window.location.protocol &&
    url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : url.href

  return router.navigate({ href, replace })
}

function ClerkRouter() {
  const { isLoaded, isSignedIn } = useAuth()
  const [hasLoaded, setHasLoaded] = useState(isLoaded)
  const previousSignedIn = useRef<boolean | undefined>(undefined)

  useEffect(() => {
    if (!isLoaded) return

    const previous = previousSignedIn.current
    previousSignedIn.current = isSignedIn
    if (previous !== undefined && previous !== isSignedIn) {
      void router.invalidate()
    }
  }, [isLoaded, isSignedIn])

  if (isLoaded && !hasLoaded) setHasLoaded(true)
  if (!hasLoaded) return <p className="p-8">Loading your session…</p>

  return (
    <RouterProvider router={router} context={{ isSignedIn: !!isSignedIn }} />
  )
}

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl="/"
      routerPush={(to) => navigateFromClerk(to, false)}
      routerReplace={(to) => navigateFromClerk(to, true)}
    >
      <ClerkRouter />
    </ClerkProvider>,
  )
}
