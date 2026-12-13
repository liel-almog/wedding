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
  AwaitingReply: 'awaiting_reply',
  Attending: 'attending',
  Maybe: 'maybe',
  Declined: 'declined',
} as const

const rsvpSchema = z.enum(rsvpOptions, { error: 'Select an RSVP reply.' })

const optionalGuestText = customValidation.longText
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
  language: z.enum(languageOptions, {
    error: 'Select an invitation language.',
  }),
  customMessage: customValidation.longText,
  rsvp: z.union([rsvpSchema, z.literal('cancelled')]),
  plusOneAllowed: z.boolean(),
  notes: optionalGuestText,
  allergies: optionalGuestText,
})

export const createGuestSchema = guestSchema
  .omit({ id: true, invitationUuid: true })
  .extend({
    language: guestSchema.shape.language.default(languageOptions.Hebrew),
    rsvp: rsvpSchema,
    plusOneAllowed: guestSchema.shape.plusOneAllowed.default(false),
  })

// Preserve server text without reapplying form validation or trimming.
export const guestResponseSchema = guestSchema
  .pick({
    id: true,
    invitationUuid: true,
    affiliation: true,
    language: true,
    rsvp: true,
    plusOneAllowed: true,
  })
  .extend({
    firstName: z.string(),
    lastName: z.string(),
    phoneNumber: z.string(),
    customMessage: z.string(),
    notes: z.string().nullable(),
    allergies: z.string().nullable(),
  })

export type Guest = z.output<typeof guestResponseSchema>
export type CreateGuestInput = z.input<typeof createGuestSchema>

// An unselected affiliation, shown by the form until a guest is chosen.
export const affiliationPlaceholder = ''

export type GuestFormValues = Omit<CreateGuestInput, 'affiliation'> & {
  affiliation: CreateGuestInput['affiliation'] | typeof affiliationPlaceholder
}
