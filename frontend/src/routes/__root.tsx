import styles from '#/components/styles/layout.module.css'
import {
  Link,
  Outlet,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { SignOutButton } from '@clerk/react'
import { Button, buttonVariants } from '#/components/ui/button'
import '../styles.css'

export const Route = createRootRouteWithContext<{
  isSignedIn: boolean
  ready: boolean
}>()({
  component: Layout,
  notFoundComponent: () => (
    <section className="space-y-5 py-12">
      <h1>Page unavailable</h1>
      <Link to="/" className={buttonVariants({ variant: 'outline' })}>
        Return home
      </Link>
    </section>
  ),
})
const navLink =
  'inline-flex min-h-11 items-center rounded-md px-2.5 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:text-primary aria-[current=page]:underline underline-offset-4'
function Layout() {
  const { isSignedIn } = Route.useRouteContext()
  return (
    <div className={styles.shell}>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card px-3 py-2 focus:fixed focus:top-2 focus:left-2 focus:not-sr-only"
      >
        Skip to content
      </a>
      <header className={`${styles.edge} border-b border-border bg-card`}>
        <div
          className={`${styles.container} flex min-h-14 items-center justify-between gap-2 sm:min-h-16`}
        >
          <Link
            to="/"
            aria-label="Wedding Register home"
            className="inline-flex min-h-11 items-center gap-2 font-serif text-lg tracking-tight sm:text-xl"
          >
            <img src="/logo.svg" alt="" className="h-10 w-auto" />
            Wedding Register
          </Link>
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-1 text-sm font-medium sm:gap-2"
          >
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={`${navLink} max-sm:hidden`}
            >
              Home
            </Link>
            {isSignedIn ? (
              <>
                <Link to="/admin" className={navLink}>
                  Register
                </Link>
                <SignOutButton>
                  <Button variant="ghost" className="px-2.5">
                    Sign out
                  </Button>
                </SignOutButton>
              </>
            ) : (
              <Link to="/login" className={navLink}>
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main
        id="main"
        data-scroll-restoration-id="page"
        tabIndex={-1}
        className={styles.main}
      >
        <div className={styles.container}>
          <Outlet />
        </div>
      </main>
      <footer
        className={`${styles.edge} border-t border-border bg-card text-muted-foreground`}
      >
        <div
          className={`${styles.container} flex min-h-9 items-center justify-between gap-3 py-1.5 text-xs sm:min-h-10`}
        >
          <span className="font-serif italic">Wedding Register</span>
          <span>Wedding administration</span>
        </div>
      </footer>
      {import.meta.env.DEV && (
        <TanStackDevtools
          config={{ position: 'bottom-right', triggerHidden: true }}
          plugins={[
            {
              name: 'TanStack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
      )}
    </div>
  )
}
