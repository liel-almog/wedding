import { mutationOptions } from '@tanstack/react-query'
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

export const createGuestSchema = z.object({
  firstName: guestText(100).refine(Boolean, 'Enter a first name.'),
  lastName: guestText(100).refine(Boolean, 'Enter a last name.'),
  phoneNumber: z
    .string()
    .transform(trim)
    .refine(
      (value) => /^\+[1-9][0-9]{1,14}$/.test(value),
      'Enter a phone number starting with + and the country code.',
    ),
  rsvp: rsvpSchema,
  notes: guestText(1000),
  allergies: guestText(1000),
})

export type CreateGuestInput = z.output<typeof createGuestSchema>

const createdGuestSchema = createGuestSchema.extend({ id: z.int().positive() })
const apiErrorSchema = z.object({ message: z.string() })

export function createGuestMutation(getToken: () => Promise<string | null>) {
  return mutationOptions({
    mutationKey: ['guests', 'create'],
    retry: false,
    gcTime: 0,
    mutationFn: async (input: CreateGuestInput) => {
      const token = await getToken()
      if (!token) {
        throw new Error('Your session expired. Sign in again to add a guest.')
      }

      const baseUrl = (
        import.meta.env.VITE_API_URL ??
        (import.meta.env.DEV ? 'http://127.0.0.1:8080' : '')
      ).replace(/\/+$/, '')
      const response = await fetch(`${baseUrl}/api/guests`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      }).catch(() => {
        throw new Error(
          'Could not reach the server. Check your connection and try again.',
        )
      })

      if (response.status === 401 || response.status === 403) {
        throw new Error('Your session expired. Sign in again to add a guest.')
      }

      const body: unknown = await response.json().catch(() => undefined)
      if (!response.ok) {
        const error = apiErrorSchema.safeParse(body)
        throw new Error(
          response.status < 500 && error.success
            ? error.data.message
            : 'Could not add the guest. Please try again.',
        )
      }

      const guest = createdGuestSchema.safeParse(body)
      if (!guest.success) {
        throw new Error('The server did not confirm the guest details.')
      }

      return guest.data
    },
  })
}
