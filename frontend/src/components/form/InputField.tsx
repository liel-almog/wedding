import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps, HTMLInputTypeAttribute } from 'react'
import { Field, FieldLabel } from '../ui/field'
import { Input } from '../ui/input'
import { CustomFieldFooter } from './CustomFieldError'
import type { ControlField, ControlProps } from './form-context'
import { inputClass, useFormIds } from './form-context'

type KnownInputType<T = HTMLInputTypeAttribute> = T extends string
  ? string extends T
    ? never
    : T
  : never

const unsupportedInputTypes = [
  'checkbox',
  'radio',
  'number',
  'file',
] as const satisfies readonly KnownInputType[]
type UnsupportedInputType = (typeof unsupportedInputTypes)[number]

interface InputFieldProps extends ControlProps<typeof Input, 'type'> {
  field: ControlField<string>
  type?: Exclude<KnownInputType, UnsupportedInputType>
}

export function InputField(props: InputFieldProps) {
  const { field, ...restProps } = props
  const isInvalid =
    (field.state.meta.isBlurred || field.form.state.submissionAttempts > 0) &&
    !field.state.meta.isValid

  const { id, descriptionId, errorId } = useFormIds()

  const { label, description, className, type, ...userProps } = restProps

  const fieldProps: ComponentProps<typeof Input> = {
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
    onBlur: field.handleBlur,
  }

  const mergedProps = mergeProps<typeof Input>(fieldProps, userProps)

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        dir={type === 'tel' ? 'ltr' : 'auto'}
        {...mergedProps}
        id={id}
        aria-invalid={isInvalid}
        aria-required={props.required}
        aria-busy={field.state.meta.isValidating}
        aria-describedby={descriptionId}
        className={cn(inputClass, className)}
        type={type}
      />
      <CustomFieldFooter
        isInvalid={isInvalid}
        descriptionId={descriptionId}
        description={description}
        errorId={errorId}
        errors={field.state.meta.errors}
      />
    </Field>
  )
}
