import { useAppForm } from '#/components/form/form'

import { createGuestSchema } from '#/models/guest.model'
import { revalidateLogic } from '@tanstack/react-form'
import { toast } from '#/components/ui/toast'
import { useId } from 'react'
import { useMutation } from '@tanstack/react-query'
import { createGuestMutation } from '../mutations'
import { createGuestFormOptions, guestFormSchema } from './form'

export const useCreateGuestForm = () => {
  const formId = useId()
  const mutation = useMutation(createGuestMutation())
  const form = useAppForm({
    ...createGuestFormOptions,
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
