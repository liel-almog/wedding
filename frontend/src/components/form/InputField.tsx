import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldError, FieldLabel } from '../ui/field'
import { Input } from '../ui/input'
import { CustomFieldError } from './CustomFieldError'
import type { ControlProps } from './form-context'
import { useControl, useFieldContext } from './form-context'

interface InputFieldProps extends ControlProps<typeof Input, 'type'> {
  type?: 'text' | 'tel' | 'email' | 'url' | 'password' | 'search'
}

export function InputField(props: InputFieldProps) {
  const { label, control, rest } = useControl<string, typeof props>(props)
  const { className, type, ...userProps } = rest
  const field = useFieldContext<string>()

  const fieldProps: ComponentProps<typeof Input> = {
    ...control,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
    onBlur: field.handleBlur,
  }

  const mergedProps = mergeProps<typeof Input>(fieldProps, userProps)

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={control.id}>{label}</FieldLabel>
      <Input
        dir={type === 'tel' ? 'ltr' : 'auto'}
        {...mergedProps}
        className={cn(className)}
        type={type}
        aria-invalid={isInvalid}
      />
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
