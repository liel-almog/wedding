import { guestFormOptions } from './form'
import { useAppForm } from '#/components/form/form'
import { affiliationOptions, languageOptions } from '#/models/guest.model'

// Compile only. This component is never imported by the application.
interface GuestFieldChecksProps {
  validate: (value: string, signal: AbortSignal) => Promise<string | undefined>
}

export function GuestFieldChecks({ validate }: GuestFieldChecksProps) {
  const form = useAppForm(guestFormOptions)

  // @ts-expect-error Unknown field names must fail.
  form.getFieldValue('firstNames')
  // @ts-expect-error A checkbox stores a boolean.
  form.setFieldValue('plusOneAllowed', 'yes')

  const wrong = { label: 'Language', options: affiliationOptions }

  return (
    <>
      <form.AppField
        name="firstName"
        validators={{
          onChangeAsyncDebounceMs: 300,
          onChangeAsync: ({ value, signal }) => validate(value, signal),
        }}
      >
        {(field) => (
          <>
            <field.InputField field={field} label="Name" />
            <field.TextareaField
              field={field}
              label="Name"
              name="guest-name"
              onChange={(event) => event.currentTarget.value.trim()}
              onBlur={(event) => event.currentTarget.checkValidity()}
              rows={2}
              maxLength={100}
            />
            {/* @ts-expect-error The form owns the textarea value. */}
            <field.TextareaField field={field} label="Name" value="override" />
            {/* @ts-expect-error Checkbox state uses checked, not a text input value. */}
            <field.InputField field={field} type="checkbox" label="Name" />
            {/* @ts-expect-error A checkbox cannot edit text. */}
            <field.CheckboxField field={field} label="Name" />
          </>
        )}
      </form.AppField>
      <form.AppField name="plusOneAllowed">
        {(field) => (
          <>
            <field.CheckboxField
              field={field}
              label="Plus one"
              onCheckedChange={(checked) => !checked}
            />
            {/* @ts-expect-error Textareas cannot edit booleans. */}
            <field.TextareaField field={field} label="Plus one" />
            {/* @ts-expect-error Text inputs cannot edit booleans. */}
            <field.InputField field={field} label="Plus one" />
          </>
        )}
      </form.AppField>
      <form.AppField name="language">
        {(field) => (
          <>
            <field.SelectField
              field={field}
              label="Language"
              options={languageOptions}
            />
            {/* @ts-expect-error Affiliation values cannot populate language. */}
            <field.SelectField field={field} {...wrong} />
          </>
        )}
      </form.AppField>
    </>
  )
}
