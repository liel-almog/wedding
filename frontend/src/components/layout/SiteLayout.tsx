import { Outlet } from '@tanstack/react-router'

// Guest-facing shell. It never renders Clerk UI or links to the admin area.
// <main> scrolls because the root layout is a full-height flex column.
export function SiteLayout() {
  return (
    <main
      id="main"
      data-scroll-restoration-id="page"
      className="h-dvh w-full overflow-y-auto bg-canvas"
    >
      <Outlet />
    </main>
  )
}
