import { ClerkLoading, Show } from '@clerk/react'
import { Link, Navigate } from '@tanstack/react-router'
import { buttonVariants } from '#/components/ui/button'

const action = buttonVariants({
  variant: 'outline',
  className: 'mt-2 justify-self-center',
})

// The only part of the public page that waits for Clerk.
export function SignInAction() {
  return (
    <>
      <ClerkLoading>
        <span
          aria-hidden="true"
          className={buttonVariants({
            variant: 'ghost',
            className:
              'mt-2 w-24 justify-self-center bg-surface-muted motion-safe:animate-pulse',
          })}
        />
      </ClerkLoading>
      <Show when="signed-out">
        <Link className={action} to="/login">
          Log in
        </Link>
      </Show>
      <Show when="signed-in">
        <Navigate to="/admin" replace />
      </Show>
    </>
  )
}
