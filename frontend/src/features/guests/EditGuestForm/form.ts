import type { GuestDetails } from '#/models/guest/guest-response.model'
import type { GuestChanges } from '#/models/guest/update-guest.model'
import { updateGuestSchema } from '#/models/guest/update-guest.model'
import type { z } from 'zod'
import { guestFormSchema } from '../CreateGuestForm/form'

export const editGuestFormSchema = guestFormSchema.extend({
  rsvp: updateGuestSchema.shape.rsvp,
})

export type EditGuestFormValues = z.input<typeof editGuestFormSchema>

export function toFormValues(guest: GuestDetails): EditGuestFormValues {
  return {
    firstName: guest.firstName,
    lastName: guest.lastName ?? '',
    phoneNumber: guest.phoneNumber,
    affiliation: guest.affiliation,
    language: guest.language,
    rsvp: guest.rsvp,
    plusOneAllowed: guest.plusOneAllowed,
    customMessage: guest.customMessage ?? '',
    notes: guest.notes ?? '',
    allergies: guest.allergies ?? '',
  }
}

export function getGuestChanges(
  values: EditGuestFormValues,
  guest: GuestDetails,
): GuestChanges {
  const parsed = updateGuestSchema.parse(values)
  const names = updateGuestSchema.keyof().options

  // Older rows can hold '' where new ones hold null. Both mean empty.
  return Object.fromEntries(
    names
      .filter((name) => (parsed[name] ?? '') !== (guest[name] ?? ''))
      .map((name) => [name, parsed[name]]),
  )
}
