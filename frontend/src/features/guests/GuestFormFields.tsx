import { withFieldGroup } from '#/components/form/form'
import {
  affiliationOptions,
  languageOptions,
  rsvpLabels,
  rsvpOptions,
} from '#/models/guest/guest-options.model'
import type { GuestFormValues } from './guestForm'
import { guestFormDefaults } from './guestForm'

export const GuestDetailsFields = withFieldGroup({
  defaultValues: guestFormDefaults,
  render: ({ group }) => (
    <>
      <div className="grid items-start gap-layout-md sm:grid-cols-2">
        <group.AppField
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
        <group.AppField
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
      <group.AppField
        name="phoneNumber"
        children={(field) => (
          <field.InputField
            field={field}
            label="Phone number"
            type="tel"
            autoComplete="section-guest tel"
            required
            placeholder="+972 52-731-9494"
            description="Example: +972 52-731-9494. Replace +972 for other countries."
          />
        )}
      />
    </>
  ),
})

interface GuestInvitationFieldsProps {
  rsvpOptions: Record<string, GuestFormValues['rsvp']>
  disabled: boolean
}

const invitationProps: GuestInvitationFieldsProps = {
  rsvpOptions,
  disabled: false,
}

export const GuestInvitationFields = withFieldGroup({
  defaultValues: guestFormDefaults,
  props: invitationProps,
  render: ({ group, rsvpOptions: options, disabled }) => (
    <>
      <div className="grid items-start gap-layout-md sm:grid-cols-3">
        <group.AppField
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
        <group.AppField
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
        <group.AppField
          name="rsvp"
          children={(field) => (
            <field.SelectField
              field={field}
              label="RSVP"
              options={options}
              labels={rsvpLabels}
              required
            />
          )}
        />
      </div>
      <group.AppField
        name="plusOneAllowed"
        children={(field) => (
          <field.CheckboxField
            disabled={disabled}
            field={field}
            label="Allow this guest to bring a plus-one"
          />
        )}
      />
      <group.AppField
        name="customMessage"
        children={(field) => (
          <field.TextareaField
            field={field}
            label="Custom invitation message (optional)"
          />
        )}
      />
    </>
  ),
})

export const GuestNotesFields = withFieldGroup({
  defaultValues: guestFormDefaults,
  render: ({ group }) => (
    <>
      <group.AppField
        name="notes"
        children={(field) => (
          <field.TextareaField field={field} label="Notes (optional)" />
        )}
      />
      <group.AppField
        name="allergies"
        children={(field) => (
          <field.TextareaField field={field} label="Allergies (optional)" />
        )}
      />
    </>
  ),
})
