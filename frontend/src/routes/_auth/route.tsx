import { Outlet, createFileRoute, redirect, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context, location }) => {
    if (context.ready && !context.isSignedIn)
      throw redirect({
        to: '/login',
        search: { returnTo: location.href },
        replace: true,
      })
  },
  component: Guard,
})
function Guard() {
  const { ready, isSignedIn } = Route.useRouteContext()
  return ready && isSignedIn ? (
    <Outlet />
  ) : (
    <section className="my-10 p-6">
      <p role="status">Checking your session…</p>
      <Link to="/login">Go to sign-in</Link>
    </section>
  )
}
