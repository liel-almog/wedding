import type { z } from 'zod'
import { languageOptions, rsvpSchema } from '#/models/guest/guest-options.model'
import { guestSchema } from '#/models/guest/guest.model'

const createRsvpSchema = rsvpSchema.exclude(['Cancelled'], {
  error: 'Select an RSVP reply.',
})

export const createRsvpOptions = createRsvpSchema.enum

export const createGuestSchema = guestSchema
  .omit({ id: true, invitationUuid: true })
  .extend({
    language: guestSchema.shape.language.default(languageOptions.Hebrew),
    rsvp: createRsvpSchema,
    plusOneAllowed: guestSchema.shape.plusOneAllowed.default(false),
  })

export type CreateGuestInput = z.input<typeof createGuestSchema>
