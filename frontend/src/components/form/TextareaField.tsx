import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Textarea } from '../ui/textarea'
import { FieldError } from './FieldError'
import { inputClass, useControl, useFieldContext } from './form-context'
import type { ControlProps } from './form-context'

interface TextareaFieldProps extends ControlProps<typeof Textarea> {}

export function TextareaField(props: TextareaFieldProps) {
  const { label, control, feedback, rest } = useControl<
    string,
    typeof props
  >(props)
  const field = useFieldContext<string>()
  const { className, rows = 3, ...userProps } = rest

  const fieldProps: ComponentProps<typeof Textarea> = {
    ...control,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
  }

  const mergedProps = mergeProps<typeof Textarea>(fieldProps, userProps)

  return (
    <div className="grid gap-layout-xxs">
      <label htmlFor={control.id}>{label}</label>
      <Textarea
        dir="auto"
        {...mergedProps}
        className={cn(inputClass, className)}
        rows={rows}
      />
      <FieldError {...feedback} />
    </div>
  )
}
