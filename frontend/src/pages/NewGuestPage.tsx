import { UnsavedChangesDialog } from '#/components/form/UnsavedChangesDialog'
import { Button, buttonVariants } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import { useCreateGuestForm } from '#/features/guests/CreateGuestForm/useCreateGuestForm'
import { GuestFormCard } from '#/features/guests/GuestFormCard'
import {
  GuestDetailsFields,
  GuestInvitationFields,
  GuestNotesFields,
} from '#/features/guests/GuestFormFields'
import { guestFormFields } from '#/features/guests/guestForm'
import { createRsvpOptions } from '#/models/guest/create-guest.model'
import { Link } from '@tanstack/react-router'

export function NewGuestPage() {
  const { form, formId, handleSubmit } = useCreateGuestForm()

  return (
    <section className="mx-auto flex max-w-[42rem] flex-col gap-layout-lg py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <header className="flex flex-col gap-layout-xs">
        <h1>Add guest</h1>
        <p>Enter the guest's details, invitation and reply.</p>
      </header>
      <Separator />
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
            className={buttonVariants({
              variant: 'outline',
              className: 'min-h-11',
            })}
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
    </section>
  )
}
