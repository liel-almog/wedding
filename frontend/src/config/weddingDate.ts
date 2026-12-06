import { weddingDetails } from './weddingDetails'

const { when } = weddingDetails

export const weddingDateLabel = new Intl.DateTimeFormat('en', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: when.timeZone,
}).format(new Date(when.startsAt))
