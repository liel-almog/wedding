import { z } from 'zod'

export const affiliationOptions = {
  Bride: 'bride',
  Groom: 'groom',
  Both: 'both',
} as const

export const languageOptions = {
  Hebrew: 'hebrew',
  English: 'english',
} as const

export const rsvpOptions = {
  AwaitingReply: 'awaiting_reply',
  Attending: 'attending',
  Maybe: 'maybe',
  Declined: 'declined',
  Cancelled: 'cancelled',
} as const

export const affiliationSchema = z.enum(affiliationOptions, {
  error: 'Select a guest affiliation.',
})

export const languageSchema = z.enum(languageOptions, {
  error: 'Select an invitation language.',
})

export const rsvpSchema = z.enum(rsvpOptions)

export const rsvpLabels = {
  [rsvpOptions.AwaitingReply]: 'Awaiting reply',
  [rsvpOptions.Attending]: 'Attending',
  [rsvpOptions.Declined]: 'Declined',
  [rsvpOptions.Cancelled]: 'Cancelled',
  [rsvpOptions.Maybe]: 'Maybe',
} as const satisfies Record<z.output<typeof rsvpSchema>, string>
