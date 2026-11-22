import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context }) => {
    if (!context.isSignedIn) {
      throw redirect({ to: '/', replace: true })
    }
  },
  component: Outlet,
})
