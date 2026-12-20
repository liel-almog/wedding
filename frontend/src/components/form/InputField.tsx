import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { Input } from '../ui/input'
import { FieldError } from './FieldError'
import { inputClass, useControl } from './form-context'
import type { ControlProps, FieldProps } from './form-context'
import type { ComponentProps } from 'react'

interface InputFieldProps
  extends FieldProps<string>, ControlProps<typeof Input> {}

export function InputField(props: InputFieldProps) {
  const { field, label, control, feedback, rest } = useControl(props)
  const { className, type, ...userProps } = rest

  const fieldProps: ComponentProps<typeof Input> = {
    ...control,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
  }

  const mergedProps = mergeProps<typeof Input>(fieldProps, userProps)

  return (
    <div className="grid gap-layout-xxs">
      <label htmlFor={control.id}>{label}</label>
      <Input
        dir={type === 'tel' ? 'ltr' : 'auto'}
        {...mergedProps}
        className={cn(inputClass, className)}
        type={type}
      />
      <FieldError {...feedback} />
    </div>
  )
}
