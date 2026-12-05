import { weddingConfig } from '#/config/wedding.config'

const { when, locale } = weddingConfig

// The config is static, so format the date once when the module loads.
export const weddingDateLabel = when
  ? new Intl.DateTimeFormat(locale, {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: when.timeZone,
    }).format(new Date(when.startsAt))
  : null
