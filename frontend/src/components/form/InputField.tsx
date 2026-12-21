import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldLabel } from '../ui/field'
import { Input } from '../ui/input'
import { CustomFieldError } from './CustomFieldError'
import type { ControlProps } from './form-context'
import { useControl, useFieldContext } from './form-context'

interface InputFieldProps extends ControlProps<typeof Input> {}

export function InputField(props: InputFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  const { label, control, feedback, rest } = useControl<string, typeof props>(
    props,
    isInvalid,
  )

  const { className, type, ...userProps } = rest

  const fieldProps: ComponentProps<typeof Input> = {
    ...control,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
  }

  const mergedProps = mergeProps<typeof Input>(fieldProps, userProps)

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={control.id}>{label}</FieldLabel>
      <Input
        dir={type === 'tel' ? 'ltr' : 'auto'}
        {...mergedProps}
        className={cn(className)}
        type={type}
      />
      <CustomFieldError {...feedback} />
    </Field>
  )
}
