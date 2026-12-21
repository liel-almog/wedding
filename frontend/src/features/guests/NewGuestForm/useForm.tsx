import { useAppForm } from '#/components/form/form'

import {
  createGuestSchema,
  guestName,
  createRsvpOptions,
  languageOptions,
} from '#/models/guest.model'
import { formOptions } from '@tanstack/react-form'
import { z } from 'zod'
import { customValidation } from '#/utils/zodValidation'
import { toast } from '#/components/ui/toast'
import { useId } from 'react'
import { useMutation } from '@tanstack/react-query'
import { createGuestMutation } from '../mutations'

const fields = createGuestSchema.shape

// Controls always supply concrete values, including an empty affiliation placeholder.
const guestFormSchema = createGuestSchema.extend({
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

export const useCreateGuestForm = () => {
  const formId = useId()
  const mutation = useMutation(createGuestMutation())
  const form = useAppForm({
    ...guestFormOptions,
    onSubmitInvalid: () => {
      // Wait for the controls to be enabled and their errors to render.
      requestAnimationFrame(() => {
        document
          .getElementById(formId)
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus()
      })
    },
    onSubmit: async ({ value, formApi }) => {
      const guest = await mutation.mutateAsync(createGuestSchema.parse(value))
      formApi.reset()
      toast.add({
        type: 'success',
        title: 'Guest added',
        description: [guest.firstName, guest.lastName]
          .filter(Boolean)
          .join(' '),
      })
    },
  })

  return {
    form,
    formId,
    mutation,
  }
}
