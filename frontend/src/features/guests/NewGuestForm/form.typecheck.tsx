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

  // @ts-expect-error Affiliation values cannot populate language.
  form.setFieldValue('language', affiliationOptions.Bride)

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
            <field.InputField label="Name" />
            <field.TextareaField
              label="Name"
              name="guest-name"
              onChange={(event) => event.currentTarget.value.trim()}
              onBlur={(event) => event.currentTarget.checkValidity()}
              rows={2}
              maxLength={100}
            />
            {/* @ts-expect-error The form owns the textarea value. */}
            <field.TextareaField label="Name" value="override" />
            {/* @ts-expect-error Checkbox state uses checked, not a text input value. */}
            <field.InputField type="checkbox" label="Name" />
          </>
        )}
      </form.AppField>
      <form.AppField name="plusOneAllowed">
        {(field) => (
          <>
            <field.CheckboxField
              label="Plus one"
              onCheckedChange={(checked) => !checked}
            />
            {/* @ts-expect-error The form owns the checkbox state. */}
            <field.CheckboxField label="Plus one" checked />
          </>
        )}
      </form.AppField>
      <form.AppField name="language">
        {(field) => (
          <>
            <field.SelectField label="Language" options={languageOptions} />
            <field.SelectField
              label="Language"
              options={languageOptions}
              // @ts-expect-error The form owns the select value.
              value="hebrew"
            />
          </>
        )}
      </form.AppField>
    </>
  )
}
