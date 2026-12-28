import {
  createGuestSchema,
  createRsvpOptions,
} from '#/models/guest/create-guest.model'
import { languageOptions } from '#/models/guest/guest-options.model'
import { guestName } from '#/models/guest/guest.model'
import { customValidation } from '#/utils/zodValidation'
import { formOptions, revalidateLogic } from '@tanstack/react-form'
import { z } from 'zod'

const fields = createGuestSchema.shape

// Controls always supply concrete values, including an empty affiliation placeholder.
export const guestFormSchema = createGuestSchema.extend({
  affiliation: z.preprocess(
    (value: z.input<typeof fields.affiliation> | '') => value,
    fields.affiliation,
  ),
  lastName: guestName,
  customMessage: customValidation.longText,
  notes: customValidation.longText,
  allergies: customValidation.longText,
  language: fields.language.unwrap(),
  plusOneAllowed: fields.plusOneAllowed.unwrap(),
})

const defaultValues: z.input<typeof guestFormSchema> = {
  firstName: '',
  lastName: '',
  phoneNumber: '+972',
  affiliation: '',
  language: languageOptions.Hebrew,
  rsvp: createRsvpOptions.AwaitingReply,
  plusOneAllowed: false,
  customMessage: '',
  notes: '',
  allergies: '',
}

export const createGuestFormOptions = formOptions({
  defaultValues,
  // Validate every field on submit even if a previous edit already failed.
  canSubmitWhenInvalid: true,
  validationLogic: revalidateLogic({
    mode: 'submit',
    modeAfterSubmission: 'change',
  }),
  validators: { onDynamic: guestFormSchema },
})
