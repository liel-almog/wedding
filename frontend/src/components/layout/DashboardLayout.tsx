import styles from './Shell.module.css'
import { Link, Outlet } from '@tanstack/react-router'
import { ClerkStatusNotice } from '#/components/auth/ClerkStatusNotice'
import { weddingConfig } from '#/config/wedding.config'
import { AccountMenu } from './AccountMenu'
import { Logo } from './Logo'
import { SkipLink } from './SkipLink'
import { navLink } from './navLink'

const { siteName, viewSiteLink, navigationLabel } = weddingConfig.text.admin

// Admin shell, like dash.cloudflare.com. It lives under the _auth route, so it
// only renders for signed-in users.
export function DashboardLayout() {
  return (
    <div className={`${styles.shell} w-full`}>
      <SkipLink />
      <header className={`${styles.edge} border-b border-divider bg-canvas`}>
        <div
          className={`${styles.container} flex min-h-16 items-center justify-between gap-2`}
        >
          <Link
            to="/admin"
            aria-label={`${siteName} admin`}
            className="inline-flex min-h-11 items-center gap-1.5 text-caption font-semibold whitespace-nowrap text-ink sm:gap-2 sm:text-button sm:font-semibold"
          >
            <Logo />
            {siteName}
          </Link>
          <nav
            aria-label={navigationLabel}
            className="flex shrink-0 items-center gap-1 text-caption font-medium sm:gap-2 sm:text-button"
          >
            <Link to="/" className={navLink}>
              {viewSiteLink}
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
          <ClerkStatusNotice />
          <Outlet />
        </div>
      </main>
      <footer
        className={`${styles.edge} border-t border-divider bg-canvas text-ink-muted`}
      >
        <div className={`${styles.container} py-3 text-caption`}>
          {siteName}
        </div>
      </footer>
    </div>
  )
}
