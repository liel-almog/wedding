import { Heart } from 'lucide-react'
import { Logo } from '#/components/layout/Logo'
import { weddingDetails } from '#/features/wedding/weddingDetails'
import { weddingDateLabel } from '#/features/wedding/weddingDate'

const { couple, when } = weddingDetails

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-linear-to-b from-preview to-canvas px-layout-md pt-[clamp(3rem,12vh,6rem)] pb-layout-xxl text-center"
    >
      <Logo className="mx-auto h-12 w-16" />
      <p className="mt-layout-lg text-caption font-medium tracking-[0.18em] text-primary-deep uppercase">
        Together with our families
      </p>
      <h1
        id="hero-title"
        translate="no"
        className="mt-layout-sm font-serif text-[clamp(2.5rem,11vw,4.5rem)] leading-[1.05] font-normal tracking-normal wrap-break-word text-ink"
      >
        {couple.partnerOne}
        <span className="my-1 block text-[0.55em] text-primary italic">
          &amp;
        </span>
        {couple.partnerTwo}
      </h1>
      <p className="mt-layout-lg font-serif text-feature-title font-normal text-ink">
        {when ? (
          <time dateTime={when.startsAt}>{weddingDateLabel}</time>
        ) : (
          'Date to be announced'
        )}
      </p>
      <p className="mx-auto mt-layout-md max-w-md text-pretty">
        We’re so happy you’re here, and we can’t wait to celebrate with you.
      </p>
      <div
        aria-hidden="true"
        className="mx-auto mt-layout-xl flex items-center justify-center gap-3 text-primary-outline"
      >
        <span className="h-px w-12 bg-divider" />
        <Heart className="size-4" />
        <span className="h-px w-12 bg-divider" />
      </div>
    </section>
  )
}
