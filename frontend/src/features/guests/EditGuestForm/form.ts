import type { GuestDetails } from '#/models/guest/guest-response.model'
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
