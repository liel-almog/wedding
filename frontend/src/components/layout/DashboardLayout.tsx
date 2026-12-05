import styles from './DashboardLayout.module.css'
import { Link, Outlet } from '@tanstack/react-router'
import { AccountMenu } from './AccountMenu'
import { Logo } from './Logo'

const navLink =
  'inline-flex min-h-11 items-center rounded-control px-2 text-ink-muted hover:bg-surface-muted hover:text-ink aria-[current=page]:bg-primary-subtle aria-[current=page]:text-primary-deep sm:px-3'

// Admin shell, like dash.cloudflare.com: shown on /login and everything under /admin.
export function DashboardLayout() {
  return (
    <div className={`${styles.shell} w-full`}>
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
            to="/admin"
            aria-label="Wedding Register admin"
            className="inline-flex min-h-11 items-center gap-1.5 text-caption font-semibold whitespace-nowrap text-ink sm:gap-2 sm:text-button sm:font-semibold"
          >
            <Logo />
            Wedding Register
          </Link>
          <nav
            aria-label="Admin navigation"
            className="flex shrink-0 items-center gap-1 text-caption font-medium sm:gap-2 sm:text-button"
          >
            <Link to="/" className={navLink}>
              View site
            </Link>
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
    </div>
  )
}
