import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'
import { toast } from '#/components/ui/toast'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { rsvpLabels, rsvpOptions } from '#/models/guest/guest-options.model'
import { RevisionConflictError } from '#/services/guest.service'
import { getErrorMessage } from '#/utils/error'
import { useMutation } from '@tanstack/react-query'
import type { ComponentProps, SubmitEvent } from 'react'
import { useId, useState } from 'react'
import { updateRsvpMutation } from '../mutations'
import { RsvpBadge } from './RsvpBadge'

interface EditRsvpFormProps {
  guest: GuestListItem
  onSaved: () => void
}

function EditRsvpForm({ guest, onSaved }: EditRsvpFormProps) {
  const id = useId()
  const [status, setStatus] = useState(guest.rsvp)

  const mutation = useMutation(updateRsvpMutation())

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    mutation.mutate(
      { guestId: guest.id, revision: guest.revision, rsvp: status },
      {
        onSuccess: () => {
          toast.add({ type: 'success', title: 'RSVP saved' })
          onSaved()
        },
        onError: (error) => {
          toast.add({
            type: 'error',
            title: 'Could not save RSVP',
            description: getErrorMessage(
              error,
              'Something went wrong. Please try again.',
            ),
            priority: 'high',
          })
        },
      },
    )
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <RadioGroup
        aria-label="RSVP status"
        value={status}
        onValueChange={setStatus}
      >
        {Object.values(rsvpOptions).map((option) => (
          <FieldLabel key={option} htmlFor={`${id}-${option}`}>
            <Field orientation="horizontal" className="justify-between">
              <RsvpBadge status={option} />
              <RadioGroupItem
                id={`${id}-${option}`}
                value={option}
                className="size-3.5 [&_span_span]:size-1.5"
              />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      {mutation.error instanceof RevisionConflictError && (
        <FieldError>
          This guest was changed by someone else. The latest saved reply is{' '}
          {rsvpLabels[guest.rsvp]}. To replace it, choose a status and save
          again.
        </FieldError>
      )}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" className="min-h-11" />}>
          Cancel
        </DialogClose>
        <Button
          type="submit"
          className="min-h-11"
          disabled={mutation.isPending || status === guest.rsvp}
        >
          {mutation.isPending ? 'Saving…' : 'Save'}
        </Button>
      </DialogFooter>
    </form>
  )
}

interface EditRsvpDialogProps {
  guest: GuestListItem
  open: boolean
  onOpenChange: (open: boolean) => void
  finalFocus: ComponentProps<typeof DialogContent>['finalFocus']
}

export function EditRsvpDialog({
  guest,
  open,
  onOpenChange,
  finalFocus,
}: EditRsvpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        finalFocus={finalFocus}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Edit RSVP</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            Choose a status for <bdi>{guest.fullName}</bdi>.
          </DialogDescription>
        </DialogHeader>
        <EditRsvpForm guest={guest} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
