import { focusFirstInvalid } from '#/components/form/focusFirstInvalid'
import { useAppForm } from '#/components/form/form'
import { toast } from '#/components/ui/toast'
import type { GuestDetails } from '#/models/guest/guest-response.model'
import { PhoneAlreadyExistsError } from '#/services/guest.service'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import type { SubmitEvent } from 'react'
import { useId } from 'react'
import { createGuestFormOptions } from '../CreateGuestForm/form'
import { updateGuestMutation } from '../mutations'
import { editGuestFormSchema, getGuestChanges, toFormValues } from './form'

export const useEditGuestForm = (guest: GuestDetails) => {
  const formId = useId()
  const navigate = useNavigate()
  const mutation = useMutation(updateGuestMutation())

  const form = useAppForm({
    ...createGuestFormOptions,
    defaultValues: toFormValues(guest),
    validators: { onDynamic: editGuestFormSchema },
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: async ({ value }) => {
      const changes = getGuestChanges(value, guest)
      if (Object.keys(changes).length === 0) {
        await navigate({ to: '/admin' })
        return
      }

      try {
        await mutation.mutateAsync(
          { guestId: guest.id, revision: guest.revision, changes },
          // Skipped after unmount, so a slow save cannot pull the admin off
          // another page.
          { onSuccess: () => navigate({ to: '/admin' }) },
        )
        toast.add({ type: 'success', title: 'Guest saved' })
      } catch (error) {
        // The form shows every other error from the mutation state.
        if (!(error instanceof PhoneAlreadyExistsError)) return

        form.setErrorMap({
          onDynamic: { fields: { phoneNumber: { message: error.message } } },
        })
        focusFirstInvalid(formId)
      }
    },
  })

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (form.state.isSubmitting) return

    // TanStack Form does not submit while a field has an error, so a duplicate
    // phone error from the last save would block saving the same number again.
    form.setErrorMap({ onDynamic: { fields: {} } })

    void form.handleSubmit()
  }

  return {
    form,
    formId,
    handleSubmit,
    saveError:
      mutation.error instanceof PhoneAlreadyExistsError ? null : mutation.error,
  }
}
