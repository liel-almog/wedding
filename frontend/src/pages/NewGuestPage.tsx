import { Button, buttonVariants } from '#/components/ui/button'
import { FieldLegend, FieldSet } from '#/components/ui/field'
import { Spinner } from '#/components/ui/spinner'
import { useCreateGuestForm } from '#/features/guests/CreateGuestForm/useCreateGuestForm'
import {
  GuestDetailsFields,
  guestDetailsFields,
  GuestInvitationFields,
  guestInvitationFields,
  GuestNotesFields,
  guestNotesFields,
} from '#/features/guests/GuestFormFields'
import { createRsvpOptions } from '#/models/guest/create-guest.model'
import { Link } from '@tanstack/react-router'

export function NewGuestPage() {
  const { form, formId, handleSubmit } = useCreateGuestForm()

  return (
    <section className="mx-auto max-w-[42rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <h1>Add guest</h1>
      <form
        id={formId}
        className="mt-layout-lg"
        noValidate
        onSubmit={handleSubmit}
      >
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <FieldSet inert={isSubmitting}>
              <FieldLegend className="sr-only">Guest details</FieldLegend>
              <GuestDetailsFields form={form} fields={guestDetailsFields} />
              <GuestInvitationFields
                form={form}
                fields={guestInvitationFields}
                rsvpOptions={createRsvpOptions}
                disabled={isSubmitting}
              />
              <GuestNotesFields form={form} fields={guestNotesFields} />
            </FieldSet>
          )}
        </form.Subscribe>
        <div className="mt-layout-lg flex flex-wrap gap-layout-xs">
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                type="submit"
                className="min-h-11"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Adding guest…' : 'Add guest'}
                {isSubmitting && <Spinner data-icon="inline-start" />}
              </Button>
            )}
          </form.Subscribe>
          <Link
            to="/admin"
            className={buttonVariants({
              variant: 'ghost',
              className: 'min-h-11',
            })}
          >
            Back to guest list
          </Link>
        </div>
      </form>
    </section>
  )
}
