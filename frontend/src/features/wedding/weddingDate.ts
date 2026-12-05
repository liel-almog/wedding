import { weddingDetails } from './weddingDetails'

const { when } = weddingDetails

export const weddingDateLabel = when
  ? new Intl.DateTimeFormat('en', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: when.timeZone,
    }).format(new Date(when.startsAt))
  : null
