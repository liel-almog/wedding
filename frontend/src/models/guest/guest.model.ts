import { z } from 'zod'
import {
  affiliationSchema,
  languageSchema,
  rsvpSchema,
} from '#/models/guest/guest-options.model'
import { customValidation } from '#/utils/zodValidation'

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
  language: languageSchema,
  customMessage: optionalGuestText,
  rsvp: rsvpSchema,
  plusOneAllowed: z.boolean(),
  notes: optionalGuestText,
  allergies: optionalGuestText,
})
