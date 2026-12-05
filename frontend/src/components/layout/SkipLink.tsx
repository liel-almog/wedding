import { weddingConfig } from '#/config/wedding.config'

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-control bg-canvas px-3 py-2 focus:fixed focus:top-2 focus:left-2 focus:not-sr-only"
    >
      {weddingConfig.text.header.skipLink}
    </a>
  )
}
