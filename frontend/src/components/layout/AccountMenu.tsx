import { ClerkLoaded, ClerkLoading, Show, UserButton } from '@clerk/react'

const appearance = {
  elements: {
    userButtonTrigger:
      'grid size-11 place-items-center rounded-control border border-divider bg-canvas hover:border-primary-outline hover:bg-primary-subtle aria-expanded:border-primary-outline aria-expanded:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    userButtonAvatarBox: 'size-7 bg-primary-subtle',
    userButtonPopoverCard:
      'rounded-panel border border-divider bg-canvas shadow-panel',
    userButtonPopoverActionButton:
      'min-h-11 rounded-control text-ink hover:bg-primary-subtle hover:text-primary-deep',
    userButtonPopoverActionButtonIcon: 'text-primary-outline',
  },
}

const profileAppearance = {
  elements: {
    navbar: 'bg-canvas',
    navbarMobileMenuRow: 'bg-canvas',
  },
}

// Looks like the loaded trigger, so nothing visibly changes when it arrives.
const placeholder = (
  <span
    aria-hidden="true"
    className="grid size-11 place-items-center rounded-control border border-divider bg-canvas"
  >
    <span className="size-7 rounded-full bg-primary-subtle" />
  </span>
)

const slot = 'ms-1 grid size-11 place-items-center'

export function AccountMenu() {
  return (
    <>
      <ClerkLoading>
        <div className={slot} />
      </ClerkLoading>
      <ClerkLoaded>
        <Show when="signed-in">
          <div className={slot}>
            <UserButton
              appearance={appearance}
              fallback={placeholder}
              userProfileProps={{ appearance: profileAppearance }}
            />
          </div>
        </Show>
      </ClerkLoaded>
    </>
  )
}
