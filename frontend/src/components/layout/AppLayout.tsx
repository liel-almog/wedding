import styles from './AppLayout.module.css'
import { Link, Outlet } from '@tanstack/react-router'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'

const navLink =
  'inline-flex min-h-11 items-center rounded-md px-1.5 text-muted-foreground sm:px-2.5 hover:bg-muted hover:text-foreground aria-[current=page]:text-primary aria-[current=page]:underline underline-offset-4'
export function AppLayout() {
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
            className="inline-flex min-h-11 items-center gap-1.5 font-serif text-base/none tracking-tight whitespace-nowrap text-primary min-[375px]:text-lg/none sm:gap-2 sm:text-2xl/none"
          >
            <span
              aria-hidden="true"
              className="h-8 w-10 shrink-0 bg-success mask-[url(/logo.svg)] mask-contain mask-center mask-no-repeat sm:h-10 sm:w-[3.33rem]"
            />
            Wedding Register
          </Link>
          <nav
            aria-label="Main navigation"
            className="flex shrink-0 items-center gap-1 text-sm font-medium sm:gap-2"
          >
            <Link to="/" activeOptions={{ exact: true }} className={navLink}>
              Home
            </Link>
            <Link to="/admin" className={navLink}>
              Admin
            </Link>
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
        className={`${styles.edge} border-t border-border bg-muted/60 text-muted-foreground`}
      >
        <div
          className={`${styles.container} flex min-h-9 items-center justify-between gap-3 py-1.5 text-xs sm:min-h-10`}
        >
          <span className="font-serif text-sm/none italic">
            Wedding Register
          </span>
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
