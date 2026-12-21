import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldLabel } from '../ui/field'
import { Textarea } from '../ui/textarea'
import { CustomFieldError } from './CustomFieldError'
import type { ControlProps } from './form-context'
import { inputClass, useControl, useFieldContext } from './form-context'

interface TextareaFieldProps extends ControlProps<typeof Textarea> {}

export function TextareaField(props: TextareaFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  const { label, control, feedback, rest } = useControl<string, typeof props>(
    props,
    isInvalid,
  )
  const { className, rows = 3, ...userProps } = rest

  const fieldProps: ComponentProps<typeof Textarea> = {
    ...control,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
  }

  const mergedProps = mergeProps<typeof Textarea>(fieldProps, userProps)

  return (
    <Field>
      <FieldLabel htmlFor={control.id}>{label}</FieldLabel>
      <Textarea
        dir="auto"
        {...mergedProps}
        className={cn(inputClass, className)}
        rows={rows}
      />
      <CustomFieldError {...feedback} />
    </Field>
  )
}
