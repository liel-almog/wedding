import {
  languageOptions,
  rsvpOptions,
} from '#/models/guest/guest-options.model'
import { guestName } from '#/models/guest/guest.model'
import { updateGuestSchema } from '#/models/guest/update-guest.model'
import { customValidation } from '#/utils/zodValidation'
import {
  createFieldMap,
  formOptions,
  revalidateLogic,
} from '@tanstack/react-form'
import { z } from 'zod'

const { affiliation } = updateGuestSchema.shape

// Controls always supply concrete values, including an empty affiliation placeholder.
export const guestFormSchema = updateGuestSchema.extend({
  affiliation: z.preprocess(
    (value: z.input<typeof affiliation> | '') => value,
    affiliation,
  ),
  lastName: guestName,
  customMessage: customValidation.longText,
  notes: customValidation.longText,
  allergies: customValidation.longText,
})

export type GuestFormValues = z.input<typeof guestFormSchema>

export const guestFormDefaults: GuestFormValues = {
  firstName: '',
  lastName: '',
  phoneNumber: '+972',
  affiliation: '',
  language: languageOptions.Hebrew,
  rsvp: rsvpOptions.AwaitingReply,
  plusOneAllowed: false,
  customMessage: '',
  notes: '',
  allergies: '',
}

export const guestFormFields = createFieldMap(guestFormDefaults)

export const guestFormOptions = formOptions({
  defaultValues: guestFormDefaults,
  // Validate every field on submit even if a previous edit already failed.
  canSubmitWhenInvalid: true,
  validationLogic: revalidateLogic({
    mode: 'submit',
    modeAfterSubmission: 'change',
  }),
  validators: { onDynamic: guestFormSchema },
})
