import { focusFirstInvalid } from '#/components/form/focusFirstInvalid'
import { useAppForm } from '#/components/form/form'
import { toast } from '#/components/ui/toast'
import type { GuestDetails } from '#/models/guest/guest-response.model'
import { updateGuestSchema } from '#/models/guest/update-guest.model'
import { PhoneAlreadyExistsError } from '#/services/guest.service'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import isEqual from 'fast-deep-equal'
import type { SubmitEvent } from 'react'
import { useId } from 'react'
import { guestFormOptions } from '../guestForm'
import { updateGuestMutation } from '../mutations'
import { toFormValues } from './form'

export const useEditGuestForm = (guest: GuestDetails) => {
  const formId = useId()
  const navigate = useNavigate()
  const mutation = useMutation(updateGuestMutation())

  const form = useAppForm({
    ...guestFormOptions,
    defaultValues: toFormValues(guest),
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: async ({ value }) => {
      const before = updateGuestSchema.safeParse(guest).data
      const after = updateGuestSchema.parse(value)
      if (isEqual(before, after)) {
        await navigate({ to: '/admin', ignoreBlocker: true })
        return
      }

      try {
        await mutation.mutateAsync(
          { guestId: guest.id, revision: guest.revision, changes: after },
          { onSuccess: () => navigate({ to: '/admin', ignoreBlocker: true }) },
        )
        toast.add({ type: 'success', title: 'Guest saved' })
      } catch (error) {
        if (error instanceof PhoneAlreadyExistsError) {
          form.setErrorMap({
            onDynamic: { fields: { phoneNumber: { message: error.message } } },
          })
        }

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
