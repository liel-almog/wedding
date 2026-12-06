import styles from './Shell.module.css'
import { Link, Outlet } from '@tanstack/react-router'
import { weddingDetails } from '#/features/wedding/weddingDetails'
import { Logo } from './Logo'
import { SkipLink } from './SkipLink'
import { navLink } from './navLink'

const { couple } = weddingDetails

function SiteHeader() {
  return (
    <header className={`${styles.edge} border-b border-divider bg-canvas`}>
      <div
        className={`${styles.container} flex min-h-16 items-center justify-between gap-2`}
      >
        <Link
          to="/"
          className="inline-flex min-h-11 min-w-0 items-center gap-2 font-serif text-button text-ink"
        >
          <Logo />
          <span
            translate="no"
            title={`${couple.partnerOne} & ${couple.partnerTwo}`}
            className="truncate"
          >
            {couple.partnerOne} &amp; {couple.partnerTwo}
          </span>
        </Link>
        <Link
          to="/admin"
          className={`${navLink} shrink-0 text-caption font-medium sm:text-button`}
        >
          Admin
        </Link>
      </div>
    </header>
  )
}

// Guest-facing shell. It never renders Clerk UI; the header only links to the
// admin area, which shows the sign-in page to anyone without a session.
export function SiteLayout() {
  return (
    <div className={`${styles.shell} w-full`}>
      <SkipLink />
      <SiteHeader />
      <main
        id="main"
        data-scroll-restoration-id="page"
        tabIndex={-1}
        className={`${styles.main} ${styles.fullBleed} bg-canvas`}
      >
        <Outlet />
      </main>
    </div>
  )
}
