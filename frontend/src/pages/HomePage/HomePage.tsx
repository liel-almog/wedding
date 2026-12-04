import { ClerkStatusNotice } from '#/components/auth/ClerkStatusNotice'
import { InfoCard } from '#/components/ui/InfoCard'
import { guestCards } from './homeContent'
import { GuestHero } from './sections/GuestHero'
import { SignInAction } from './SignInAction'

export function HomePage() {
  return (
    <section className="mx-auto grid max-w-[30rem] gap-4 py-[clamp(2.5rem,7vw,var(--spacing-layout-section))]">
      <ClerkStatusNotice />
      <GuestHero />
      {guestCards.map((card) => (
        <InfoCard key={card.title} {...card} />
      ))}
      <SignInAction />
    </section>
  )
}
