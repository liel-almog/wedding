import { createGuestFormOptions } from './form'
import { useAppForm } from '#/components/form/form'
import type { ControlField } from '#/components/form/form-context'
import {
  affiliationOptions,
  languageOptions,
} from '#/models/guest/guest-options.model'

// Compile only. This component is never imported by the application.
interface GuestFieldChecksProps {
  validate: (value: string, signal: AbortSignal) => Promise<string | undefined>
}

export function GuestFieldChecks({ validate }: GuestFieldChecksProps) {
  const form = useAppForm(createGuestFormOptions)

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
            <field.InputField field={field} label="Name" />
            {/* @ts-expect-error A string field cannot be used by a checkbox. */}
            <field.CheckboxField field={field} label="Name" />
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
            {/* @ts-expect-error Radio inputs use checked state. */}
            <field.InputField field={field} type="radio" label="Name" />
            {/* @ts-expect-error Numeric fields need explicit conversion. */}
            <field.InputField field={field} type="number" label="Name" />
            {/* @ts-expect-error File inputs need separate handling. */}
            <field.InputField field={field} type="file" label="Name" />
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
            {/* @ts-expect-error A boolean field cannot be used by a text input. */}
            <field.InputField field={field} label="Plus one" />
            {/* @ts-expect-error The form owns the checkbox state. */}
            <field.CheckboxField field={field} label="Plus one" checked />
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
            <field.SelectField
              field={field}
              label="Language"
              // @ts-expect-error Affiliation options do not match a language field.
              options={affiliationOptions}
            />
            <field.SelectField
              field={field}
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

// Compile only: the change handler follows the field's value type.
export function checkControlField(field: ControlField<'hebrew' | 'english'>) {
  field.handleChange('hebrew')
  field.handleChange((previous) => previous)
  // @ts-expect-error Values outside the field's union must fail.
  field.handleChange('french')
}
