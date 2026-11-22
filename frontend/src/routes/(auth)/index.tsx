import { Show, SignInButton, SignOutButton, useUser } from '@clerk/react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/(auth)/')({ component: Home })

function Home() {
  const { isLoaded, user } = useUser()

  return (
    <main className="space-y-4 p-8">
      <h1 className="text-2xl font-bold">Wedding admin sign-in</h1>
      {!isLoaded && <p>Loading your session…</p>}
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button>Sign in</Button>
        </SignInButton>
      </Show>
      {user && (
        <>
          <p>
            Signed in as{' '}
            {user.primaryEmailAddress?.emailAddress || user.fullName || user.id}
          </p>
          <Link to="/admin" className="mr-4 underline">
            Open admin page
          </Link>
          <SignOutButton>
            <Button variant="outline">Sign out</Button>
          </SignOutButton>
        </>
      )}
    </main>
  )
}
