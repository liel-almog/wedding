import { z } from 'zod'

export const rsvpOptions = {
  Attending: 'attending',
  Maybe: 'maybe',
  Declined: 'declined',
} as const

const rsvpSchema = z.enum(rsvpOptions, { error: 'Select an RSVP reply.' })

const trim = (value: string) =>
  value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '')

function guestText(maxLength: number) {
  return z
    .string()
    .transform(trim)
    .refine((value) => !value.includes('\0'), 'Remove invalid characters.')
    .refine(
      (value) => Array.from(value).length <= maxLength,
      `Enter at most ${maxLength} characters.`,
    )
}

export const guestSchema = z.object({
  id: z.int().positive(),
  firstName: guestText(100).refine(Boolean, 'Enter a first name.'),
  lastName: guestText(100).refine(Boolean, 'Enter a last name.'),
  phoneNumber: z.e164(),
  rsvp: rsvpSchema,
  notes: guestText(1000),
  allergies: guestText(1000),
})

export const createGuestSchema = guestSchema.omit({ id: true })

export type Guest = z.output<typeof guestSchema>
export type CreateGuestInput = z.input<typeof createGuestSchema>
