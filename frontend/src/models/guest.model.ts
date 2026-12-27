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
  Cancelled: 'cancelled',
} as const

const rsvpSchema = z.enum(rsvpOptions)
const createRsvpSchema = rsvpSchema.exclude(['Cancelled'], {
  error: 'Select an RSVP reply.',
})

export const createRsvpOptions = createRsvpSchema.enum

export const rsvpLabels = {
  [rsvpOptions.AwaitingReply]: 'Awaiting reply',
  [rsvpOptions.Attending]: 'Attending',
  [rsvpOptions.Declined]: 'Declined',
  [rsvpOptions.Cancelled]: 'Cancelled',
  [rsvpOptions.Maybe]: 'Maybe',
} as const satisfies Record<z.output<typeof rsvpSchema>, string>

export const guestName = z
  .string()
  .trim()
  .max(100)
  .refine(
    (name) => !name.includes('\0'),
    'Remove invalid characters from the name.',
  )

const optionalGuestText = customValidation.longText
  .nullable()
  .transform((value) => value || null)

export const guestSchema = z.object({
  invitationUuid: z.uuid(),
  id: z.int().positive(),
  firstName: guestName.refine(Boolean, 'Enter a first name.'),
  lastName: guestName.nullish().transform((value) => value || null),
  phoneNumber: customValidation.phone,
  affiliation: affiliationSchema,
  language: z.enum(languageOptions, {
    error: 'Select an invitation language.',
  }),
  customMessage: optionalGuestText,
  rsvp: rsvpSchema,
  plusOneAllowed: z.boolean(),
  notes: optionalGuestText,
  allergies: optionalGuestText,
})

export const createGuestSchema = guestSchema
  .omit({ id: true, invitationUuid: true })
  .extend({
    language: guestSchema.shape.language.default(languageOptions.Hebrew),
    rsvp: createRsvpSchema,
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
    lastName: z.string().nullable(),
    phoneNumber: z.string(),
    customMessage: z.string().nullable(),
    notes: z.string().nullable(),
    allergies: z.string().nullable(),
    revision: z.int().positive(),
  })

export type Guest = z.output<typeof guestResponseSchema>
export type CreateGuestInput = z.input<typeof createGuestSchema>

// Keep invitation identifiers and custom messages out of the list cache.
export const guestListSchema = guestResponseSchema
  .pick({
    id: true,
    firstName: true,
    lastName: true,
    affiliation: true,
    language: true,
    rsvp: true,
    phoneNumber: true,
    plusOneAllowed: true,
    notes: true,
    allergies: true,
    revision: true,
  })
  .transform((guest) => ({
    ...guest,
    fullName: [guest.firstName, guest.lastName].filter(Boolean).join(' '),
  }))
  .array()

export type GuestListItem = z.output<typeof guestListSchema>[number]
