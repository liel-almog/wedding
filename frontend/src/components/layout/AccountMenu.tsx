import { ClerkLoading, Show, UserButton } from '@clerk/react'
import type { ClerkAppearanceTheme } from '@clerk/shared/types'

const appearance: ClerkAppearanceTheme = {
  elements: {
    userButtonTrigger:
      'grid size-11 place-items-center rounded-control border border-divider bg-canvas hover:border-primary-outline hover:bg-primary-subtle aria-expanded:border-primary-outline aria-expanded:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    userButtonAvatarBox: 'size-7',
    userButtonPopoverCard:
      'rounded-panel border border-divider bg-canvas shadow-panel',
    userButtonPopoverActionButton:
      'min-h-11 rounded-control text-ink hover:bg-primary-subtle hover:text-primary-deep',
    userButtonPopoverActionButtonIcon: 'text-primary-outline',
  },
}

const profileAppearance: ClerkAppearanceTheme = {
  elements: {
    navbar: 'bg-canvas',
    navbarMobileMenuRow: 'bg-canvas',
  },
}

export function AccountMenu() {
  const placeholder = (
    <span
      aria-hidden="true"
      className="size-7 rounded-full bg-primary-subtle"
    />
  )

  return (
    <div className="ms-1 grid size-11 place-items-center">
      <ClerkLoading>{placeholder}</ClerkLoading>
      <Show when="signed-in">
        <UserButton
          appearance={appearance}
          fallback={placeholder}
          userProfileProps={{ appearance: profileAppearance }}
        />
      </Show>
    </div>
  )
}
