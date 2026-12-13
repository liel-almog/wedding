import { z } from 'zod'
import { customValidation } from '#/utils/zodValidation'

export const affiliationOptions = {
  Bride: 'bride',
  Groom: 'groom',
  Both: 'both',
} as const

export const languageOptions = {
  Hebrew: 'hebrew',
  English: 'english',
} as const

const affiliationSchema = z.enum(affiliationOptions, {
  error: 'Select a guest affiliation.',
})

export const rsvpOptions = {
  'Awaiting reply': 'awaiting_reply',
  Attending: 'attending',
  Maybe: 'maybe',
  Declined: 'declined',
} as const

const rsvpSchema = z.enum(rsvpOptions, { error: 'Select an RSVP reply.' })

const optionalGuestText = customValidation.longText
  .max(1000)
  .nullable()
  .transform((value) => value || null)

export const guestSchema = z.object({
  invitationUuid: z.uuid(),
  id: z.int().positive(),
  firstName: customValidation.text
    .max(100)
    .refine(Boolean, 'Enter a first name.'),
  lastName: customValidation.text
    .max(100)
    .refine(Boolean, 'Enter a last name.'),
  phoneNumber: customValidation.phone,
  affiliation: affiliationSchema,
  language: z
    .enum(languageOptions, {
      error: 'Select an invitation language.',
    })
    .default(languageOptions.Hebrew),
  customMessage: z.string().trim().max(1000),
  rsvp: z.union([rsvpSchema, z.literal('cancelled')]),
  plusOneAllowed: z.boolean(),
  notes: optionalGuestText,
  allergies: optionalGuestText,
})

export const createGuestSchema = guestSchema
  .omit({ id: true, invitationUuid: true })
  .extend({
    rsvp: rsvpSchema,
    plusOneAllowed: z.boolean().default(false),
  })

export type Guest = z.output<typeof guestSchema>
export type CreateGuestInput = z.input<typeof createGuestSchema>
