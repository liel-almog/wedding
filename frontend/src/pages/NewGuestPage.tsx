import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useAppForm } from '#/components/form/form-hook'
import { applyServerErrors } from '#/components/form/server-errors'
import { buttonVariants } from '#/components/ui/button'
import {
  guestCheckDetailsMessage,
  guestFormOptions,
  toGuestServerErrors,
} from '#/features/guests/guest-form'
import { createGuestMutation } from '#/features/guests/mutations'
import {
  affiliationOptions,
  createGuestSchema,
  languageOptions,
  rsvpOptions,
} from '#/models/guest.model'

const affiliationSelectOptions = Object.entries(affiliationOptions).map(
  ([label, value]) => ({ value, label }),
)

const languageSelectOptions = Object.entries(languageOptions).map(
  ([label, value]) => ({ value, label }),
)

const rsvpSelectOptions = Object.entries(rsvpOptions).map(([label, value]) => ({
  value,
  label: value === rsvpOptions.AwaitingReply ? 'Awaiting reply' : label,
}))

export function NewGuestPage() {
  const mutation = useMutation(createGuestMutation())

  const form = useAppForm({
    ...guestFormOptions,
    listeners: {
      onChange: () => {
        if (mutation.isSuccess) mutation.reset()
      },
    },
    onSubmit: async ({ value, formApi }) => {
      const parsed = createGuestSchema.safeParse(value)
      if (!parsed.success) {
        applyServerErrors(formApi, {
          form: guestCheckDetailsMessage,
          fields: {},
        })
        return
      }

      mutation.reset()
      try {
        await mutation.mutateAsync(parsed.data)
        formApi.reset()
      } catch (error) {
        applyServerErrors(formApi, toGuestServerErrors(error))
      }
    },
  })

  return (
    <section className="mx-auto max-w-[42rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <h1>Add guest</h1>
      <form.AppForm>
        <form.FormElement className="mt-layout-lg">
          <form.FormFieldset legend="Guest details">
            <div className="grid items-start gap-layout-md sm:grid-cols-2">
              <form.AppField name="firstName">
                {(field) => (
                  <field.TextField
                    label="First name"
                    autoComplete="section-guest given-name"
                    required
                  />
                )}
              </form.AppField>
              <form.AppField name="lastName">
                {(field) => (
                  <field.TextField
                    label="Last name"
                    autoComplete="section-guest family-name"
                    required
                  />
                )}
              </form.AppField>
            </div>

            <form.AppField name="phoneNumber">
              {(field) => (
                <field.TextField
                  label="Phone number"
                  type="tel"
                  autoComplete="section-guest tel"
                  required
                  description="Use the international format, for example +972502345678."
                />
              )}
            </form.AppField>

            <div className="grid items-start gap-layout-md sm:grid-cols-3">
              <form.AppField name="affiliation">
                {(field) => (
                  <field.SelectField
                    label="Guest affiliation"
                    placeholder="Select affiliation"
                    options={affiliationSelectOptions}
                    required
                  />
                )}
              </form.AppField>
              <form.AppField name="language">
                {(field) => (
                  <field.SelectField
                    label="Invitation language"
                    options={languageSelectOptions}
                    required
                  />
                )}
              </form.AppField>
              <form.AppField name="rsvp">
                {(field) => (
                  <field.SelectField
                    label="RSVP"
                    options={rsvpSelectOptions}
                    required
                  />
                )}
              </form.AppField>
            </div>

            <form.AppField name="plusOneAllowed">
              {(field) => (
                <field.CheckboxField label="Allow this guest to bring a plus-one" />
              )}
            </form.AppField>

            <form.AppField name="customMessage">
              {(field) => (
                <field.TextAreaField label="Custom invitation message (optional)" />
              )}
            </form.AppField>
            <form.AppField name="notes">
              {(field) => <field.TextAreaField label="Notes (optional)" />}
            </form.AppField>
            <form.AppField name="allergies">
              {(field) => <field.TextAreaField label="Allergies (optional)" />}
            </form.AppField>
          </form.FormFieldset>

          <form.FormError />
          <form.FormStatus
            message={
              mutation.isSuccess
                ? `Guest added. Guest ID ${mutation.data.id}.`
                : undefined
            }
          />

          <div className="mt-layout-lg flex flex-wrap gap-layout-xs">
            <form.SubmitButton pendingChildren="Adding guest…">
              Add guest
            </form.SubmitButton>
            <Link to="/admin" className={buttonVariants({ variant: 'ghost' })}>
              Back to guest list
            </Link>
          </div>
        </form.FormElement>
      </form.AppForm>
    </section>
  )
}
