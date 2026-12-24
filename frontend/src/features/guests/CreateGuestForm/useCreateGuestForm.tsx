import { useAppForm } from '#/components/form/form'

import { toast } from '#/components/ui/toast'
import { createGuestSchema } from '#/models/guest.model'
import { getErrorMessage } from '#/utils/error'
import { useMutation } from '@tanstack/react-query'
import type { SubmitEvent } from 'react'
import { useId } from 'react'
import { createGuestMutation } from '../mutations'
import { createGuestFormOptions } from './form'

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
      mutation.reset()
      toast.add({
        type: 'success',
        title: 'Guest added',
        description: [guest.firstName, guest.lastName]
          .filter(Boolean)
          .join(' '),
      })
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (form.state.isSubmitting) return

    try {
      await form.handleSubmit()
    } catch (error) {
      toast.add({
        type: 'error',
        title: 'Could not add guest',
        description: getErrorMessage(
          error,
          'Something went wrong. Please try again.',
        ),
        priority: 'high',
      })
    }
  }

  return {
    form,
    formId,
    handleSubmit,
  }
}
