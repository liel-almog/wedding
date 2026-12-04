import { Heart } from 'lucide-react'
import { guestContent } from '../homeContent'

export function GuestHero() {
  return (
    <header className="rounded-panel bg-preview px-5 py-10 text-center sm:py-14">
      <p className="text-caption font-semibold text-primary-deep">
        {guestContent.eyebrow}
      </p>
      <h1 className="mt-3 sm:text-display-hero">{guestContent.title}</h1>
      <div
        aria-hidden="true"
        className="my-5 flex items-center justify-center gap-3 text-primary"
      >
        <span className="h-px w-12 bg-primary-subtle" />
        <Heart className="size-5 fill-current" />
        <span className="h-px w-12 bg-primary-subtle" />
      </div>
      <p className="mx-auto max-w-sm text-pretty">{guestContent.intro}</p>
    </header>
  )
}
