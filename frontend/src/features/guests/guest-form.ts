import { formOptions, revalidateLogic } from '@tanstack/react-form'
import { schemaErrors } from '#/components/form/schema-errors'
import type { ServerFormErrors } from '#/components/form/server-errors'
import type { GuestFormValues } from '#/models/guest.model'
import {
  affiliationPlaceholder,
  createGuestSchema,
  languageOptions,
  rsvpOptions,
} from '#/models/guest.model'
import { ApiError } from '#/services/api-error'

export const guestFormDefaultValues: GuestFormValues = {
  firstName: '',
  lastName: '',
  phoneNumber: '',
  affiliation: affiliationPlaceholder,
  language: languageOptions.Hebrew,
  rsvp: rsvpOptions.AwaitingReply,
  plusOneAllowed: false,
  customMessage: '',
  notes: '',
  allergies: '',
}

export const guestFormOptions = formOptions({
  defaultValues: guestFormDefaultValues,
  validationLogic: revalidateLogic({ mode: 'change' }),
  validators: {
    onDynamic: ({ value }) => schemaErrors(createGuestSchema, value),
  },
})

export const guestCheckDetailsMessage = 'Check the guest details and try again.'

export const guestPhoneTakenMessage =
  'A guest with this phone number already exists.'

type GuestServerErrors = ServerFormErrors<keyof GuestFormValues>

// Maps a failed create request to form errors without echoing server text or
// the submitted values.
// A 409 means a duplicate phone here; do not reuse it for revision conflicts.
export function toGuestServerErrors(error: unknown): GuestServerErrors {
  if (error instanceof ApiError) {
    if (error.status === 409) {
      return { fields: { phoneNumber: guestPhoneTakenMessage } }
    }
    if (error.status === 400) {
      return { form: guestCheckDetailsMessage, fields: {} }
    }
  }

  if (error instanceof Error) return { form: error.message, fields: {} }

  return { form: 'Could not add the guest. Please try again.', fields: {} }
}
