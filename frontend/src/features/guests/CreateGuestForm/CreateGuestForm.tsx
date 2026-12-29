import { UnsavedChangesDialog } from '#/components/form/UnsavedChangesDialog'
import { Button, buttonVariants } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { Spinner } from '#/components/ui/spinner'
import { createRsvpOptions } from '#/models/guest/create-guest.model'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { guestFormFields } from '../guestForm'
import { GuestFormCard } from '../GuestFormCard'
import {
  GuestDetailsFields,
  GuestInvitationFields,
  GuestNotesFields,
} from '../GuestFormFields'
import { useCreateGuestForm } from './useCreateGuestForm'

export function CreateGuestForm() {
  const { form, formId, handleSubmit } = useCreateGuestForm()

  return (
    <>
      <form
        id={formId}
        className="flex flex-col gap-layout-lg"
        noValidate
        onSubmit={handleSubmit}
      >
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <FieldGroup inert={isSubmitting}>
              <GuestFormCard
                title="Guest details"
                description="The guest's name and phone number."
              >
                <GuestDetailsFields form={form} fields={guestFormFields} />
              </GuestFormCard>
              <GuestFormCard
                title="Invitation and RSVP"
                description="How the guest is invited, and their reply."
              >
                <GuestInvitationFields
                  form={form}
                  fields={guestFormFields}
                  rsvpOptions={createRsvpOptions}
                  disabled={isSubmitting}
                />
              </GuestFormCard>
              <GuestFormCard
                title="Notes and allergies"
                description="Anything to keep in mind for this guest."
              >
                <GuestNotesFields form={form} fields={guestFormFields} />
              </GuestFormCard>
            </FieldGroup>
          )}
        </form.Subscribe>
        <div className="flex items-center justify-between gap-layout-xs">
          <Link
            to="/admin"
            className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11')}
          >
            Cancel
          </Link>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                type="submit"
                className="min-h-11"
                disabled={isSubmitting}
              >
                {isSubmitting && <Spinner data-icon="inline-start" />}
                {isSubmitting ? 'Adding guest…' : 'Add guest'}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </form>
      <UnsavedChangesDialog hasChanges={() => !form.state.isDefaultValue} />
    </>
  )
}
