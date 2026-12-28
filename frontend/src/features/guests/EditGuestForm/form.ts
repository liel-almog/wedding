import type { GuestDetails } from '#/models/guest/guest-response.model'
import type { GuestChanges } from '#/models/guest/update-guest.model'
import { updateGuestSchema } from '#/models/guest/update-guest.model'
import type { GuestFormValues } from '../guestForm'

export function toFormValues(guest: GuestDetails): GuestFormValues {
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
  values: GuestFormValues,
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
