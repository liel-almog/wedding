import { weddingConfig } from '#/config/wedding.config'

const { couple, text } = weddingConfig

export function ClosingSection() {
  return (
    <footer className="px-layout-md pt-layout-lg pb-layout-xxl text-center">
      <p className="font-serif text-feature-title font-normal text-ink italic">
        {text.closing.signOff}{' '}
        <span translate="no">
          {couple.partnerOne} &amp; {couple.partnerTwo}
        </span>
      </p>
    </footer>
  )
}
