import { useAppForm } from '#/components/form/form'
import { Button, buttonVariants } from '#/components/ui/button'
import { FieldSet } from '#/components/ui/field'
import { Spinner } from '#/components/ui/spinner'
import { toast } from '#/components/ui/toast'
import {
  guestFormOptions,
  guestFormSchema,
} from '#/features/guests/NewGuestForm/form'
import { createGuestMutation } from '#/features/guests/mutations'
import {
  affiliationOptions,
  createGuestSchema,
  createRsvpOptions,
  languageOptions,
  rsvpLabels,
} from '#/models/guest.model'
import { useMutation } from '@tanstack/react-query'
import { revalidateLogic } from '@tanstack/react-form'
import { Link } from '@tanstack/react-router'
import { useId } from 'react'

const optionalFields = [
  { name: 'customMessage', label: 'Custom invitation message (optional)' },
  { name: 'notes', label: 'Notes (optional)' },
  { name: 'allergies', label: 'Allergies (optional)' },
] as const

export function NewGuestPage() {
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
    // Didn't decide
    validationLogic: revalidateLogic({
      mode: 'submit',
      modeAfterSubmission: 'change',
    }),
    validators: {
      onDynamic: guestFormSchema,
    },
  })

  return (
    <section className="mx-auto max-w-[42rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <h1>Add guest</h1>
      <form
        id={formId}
        className="mt-layout-lg"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault()
          if (form.state.isSubmitting) return
          mutation.reset()
          try {
            await form.handleSubmit()
          } catch (error) {
            toast.add({
              type: 'error',
              title: 'Could not add guest',
              description:
                error instanceof Error
                  ? error.message
                  : 'Something went wrong. Please try again.',
              priority: 'high',
            })
          }
        }}
      >
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <FieldSet
              disabled={isSubmitting}
              className="grid min-w-0 gap-layout-md"
            >
              <legend className="sr-only">Guest details</legend>
              <div className="grid items-start gap-layout-md sm:grid-cols-2">
                <form.AppField
                  name="firstName"
                  children={(field) => (
                    <field.InputField
                      field={field}
                      label="First name"
                      autoComplete="section-guest given-name"
                      required
                    />
                  )}
                />
                <form.AppField
                  name="lastName"
                  children={(field) => (
                    <field.InputField
                      field={field}
                      label="Last name (optional)"
                      autoComplete="section-guest family-name"
                    />
                  )}
                />
              </div>
              <form.AppField
                name="phoneNumber"
                children={(field) => (
                  <field.InputField
                    field={field}
                    label="Phone number"
                    type="tel"
                    autoComplete="section-guest tel"
                    description="Use the international format, for example +972502345678."
                  />
                )}
              />
              <div className="grid items-start gap-layout-md sm:grid-cols-3">
                <form.AppField
                  name="affiliation"
                  children={(field) => (
                    <field.SelectField
                      field={field}
                      label="Guest affiliation"
                      options={affiliationOptions}
                      placeholder="Select affiliation"
                      required
                    />
                  )}
                />
                <form.AppField
                  name="language"
                  children={(field) => (
                    <field.SelectField
                      field={field}
                      label="Invitation language"
                      options={languageOptions}
                      required
                    />
                  )}
                />
                <form.AppField
                  name="rsvp"
                  validators={{ onChange: guestFormSchema.shape.rsvp }}
                  children={(field) => (
                    <field.SelectField
                      field={field}
                      label="RSVP"
                      options={createRsvpOptions}
                      labels={rsvpLabels}
                      required
                    />
                  )}
                />
              </div>
              <form.AppField
                name="plusOneAllowed"
                children={(field) => (
                  <field.CheckboxField
                    field={field}
                    disabled={isSubmitting}
                    label="Allow this guest to bring a plus-one"
                  />
                )}
              />

              {optionalFields.map(({ name, label }) => (
                <form.AppField
                  key={name}
                  name={name}
                  validators={{ onChange: guestFormSchema.shape[name] }}
                >
                  {(field) => (
                    <field.TextareaField field={field} label={label} />
                  )}
                </form.AppField>
              ))}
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
