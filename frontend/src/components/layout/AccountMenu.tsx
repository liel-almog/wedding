import { ClerkLoading, Show, UserButton } from '@clerk/react'
import styles from './AccountMenu.module.css'

const appearance = {
  elements: {
    userButtonTrigger: styles.trigger,
    userButtonAvatarBox: 'size-7',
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

export function AccountMenu() {
  const placeholder = <span aria-hidden="true" className={styles.placeholder} />

  return (
    <div className={styles.slot}>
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
