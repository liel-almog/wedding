import { wedding } from '#/features/wedding/weddingDetails'

export function ClosingSection() {
  return (
    <footer className="px-layout-md pt-layout-lg pb-layout-xxl text-center">
      <p className="font-serif text-feature-title font-normal text-ink italic">
        With love,{' '}
        <span translate="no">
          {wedding.couple.partnerOne} &amp; {wedding.couple.partnerTwo}
        </span>
      </p>
    </footer>
  )
}
