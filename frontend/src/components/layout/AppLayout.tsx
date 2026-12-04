import styles from './AppLayout.module.css'
import { Show } from '@clerk/react'
import { Link, Outlet } from '@tanstack/react-router'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { AccountMenu } from './AccountMenu'
import { Logo } from './Logo'

const navLink =
  'inline-flex min-h-11 items-center rounded-control px-2 text-ink-muted hover:bg-surface-muted hover:text-ink aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary-deep sm:px-3'
export function AppLayout() {
  return (
    <div className={styles.shell}>
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-canvas px-3 py-2 focus:fixed focus:top-2 focus:left-2 focus:not-sr-only"
      >
        Skip to content
      </a>
      <header className={`${styles.edge} border-b border-divider bg-canvas`}>
        <div
          className={`${styles.container} flex min-h-16 items-center justify-between gap-2`}
        >
          <Link
            to="/"
            aria-label="Wedding Register home"
            className="inline-flex min-h-11 items-center gap-1.5 text-caption font-semibold whitespace-nowrap text-ink sm:gap-2 sm:text-button sm:font-semibold"
          >
            <Logo />
            Wedding Register
          </Link>
          <nav
            aria-label="Main navigation"
            className="flex shrink-0 items-center gap-1 text-caption font-medium sm:gap-2 sm:text-button"
          >
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={`${navLink} max-sm:hidden`}
            >
              Home
            </Link>
            <Show when="signed-in">
              <Link to="/admin" className={navLink}>
                Admin
              </Link>
            </Show>
            <AccountMenu />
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
        className={`${styles.edge} border-t border-divider bg-canvas text-ink-muted`}
      >
        <div className={`${styles.container} py-3 text-caption`}>
          Wedding Register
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
