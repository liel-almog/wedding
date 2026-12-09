import { z } from 'zod'
import { customValidation } from '#/utils/zodValidation'

export const rsvpOptions = {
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
  rsvp: rsvpSchema,
  notes: customValidation.longText,
  allergies: customValidation.longText,
})

export const createGuestSchema = guestSchema.omit({ id: true })

export type Guest = z.output<typeof guestSchema>
export type CreateGuestInput = z.input<typeof createGuestSchema>
