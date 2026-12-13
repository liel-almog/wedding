import { z } from 'zod'
import { customValidation } from '#/utils/zodValidation'

export const rsvpOptions = {
  'Awaiting reply': 'awaiting_reply',
  Attending: 'attending',
  Maybe: 'maybe',
  Declined: 'declined',
} as const

const rsvpSchema = z.enum(rsvpOptions, { error: 'Select an RSVP reply.' })

export const guestSchema = z.object({
  id: z.int().positive(),
  firstName: customValidation.text.refine(Boolean, 'Enter a first name.'),
  lastName: customValidation.text.refine(Boolean, 'Enter a last name.'),
  phoneNumber: customValidation.phone,
  rsvp: z.union([rsvpSchema, z.literal('cancelled')]),
  plusOneAllowed: z.boolean(),
  notes: customValidation.longText,
  allergies: customValidation.longText,
})

export const createGuestSchema = guestSchema.omit({ id: true }).extend({
  rsvp: rsvpSchema,
  plusOneAllowed: z.boolean().default(false),
})

export type Guest = z.output<typeof guestSchema>
export type CreateGuestInput = z.input<typeof createGuestSchema>
