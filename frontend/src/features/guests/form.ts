import {
  createGuestSchema,
  guestName,
  createRsvpOptions,
  languageOptions,
} from '#/models/guest.model'
import { formOptions } from '@tanstack/react-form'
import { z } from 'zod'
import { customValidation } from '#/utils/zodValidation'

const fields = createGuestSchema.shape

// Controls always supply concrete values, including an empty affiliation placeholder.
export const guestFormSchema = createGuestSchema.extend({
  affiliation: z.preprocess(
    (value: z.input<typeof fields.affiliation> | '') => value,
    fields.affiliation,
  ),
  lastName: guestName,
  notes: customValidation.longText,
  allergies: customValidation.longText,
  language: fields.language.unwrap(),
  plusOneAllowed: fields.plusOneAllowed.unwrap(),
})

const defaultValues: z.input<typeof guestFormSchema> = {
  firstName: '',
  lastName: '',
  phoneNumber: '',
  affiliation: '',
  language: languageOptions.Hebrew,
  rsvp: createRsvpOptions.AwaitingReply,
  plusOneAllowed: false,
  customMessage: '',
  notes: '',
  allergies: '',
}

export const guestFormOptions = formOptions({
  defaultValues,
  // Validate every field on submit even if a previous edit already failed.
  canSubmitWhenInvalid: true,
})
