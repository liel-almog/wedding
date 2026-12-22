import styles from './Shell.module.css'
import { Link, Outlet } from '@tanstack/react-router'
import { AccountMenu } from './AccountMenu'
import { Logo } from './Logo'
import { SkipLink } from './SkipLink'

const siteName = 'Wedding Manager'

function AdminLayoutHeader() {
  return (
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
          aria-label="Admin navigation"
          className="flex shrink-0 items-center gap-1 text-caption font-medium sm:gap-2 sm:text-button"
        >
          <Link to="/" className={styles.navLink}>
            View site
          </Link>
          <AccountMenu />
        </nav>
      </div>
    </header>
  )
}

// Admin shell, like dash.cloudflare.com. It lives under the _auth route, so it
// only renders for signed-in users.
export function AdminLayout() {
  return (
    <div className={`${styles.shell} w-full`}>
      <SkipLink />
      <AdminLayoutHeader />
      <main
        id="main"
        data-scroll-restoration-id="page"
        tabIndex={-1}
        className={styles.main}
      >
        <div className={`${styles.container} md:h-full`}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
