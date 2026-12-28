import { z } from 'zod'
import { guestSchema } from '#/models/guest/guest.model'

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

export const guestDetailsSchema = guestResponseSchema.omit({
  invitationUuid: true,
})

export type GuestDetails = z.output<typeof guestDetailsSchema>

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
