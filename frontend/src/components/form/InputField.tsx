import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { Input } from '../ui/input'
import { FieldError } from './FieldError'
import { useControl, useFieldContext } from './form-context'
import type { ControlProps } from './form-context'
import type { ComponentProps } from 'react'

interface InputFieldProps extends ControlProps<typeof Input, 'type'> {
  type?: 'text' | 'tel' | 'email' | 'url' | 'password' | 'search'
}

export function InputField(props: InputFieldProps) {
  const { label, control, feedback, rest } = useControl<string, typeof props>(
    props,
  )
  const { className, type, ...userProps } = rest
  const field = useFieldContext<string>()

  const fieldProps: ComponentProps<typeof Input> = {
    ...control,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
    onBlur: field.handleBlur,
  }

  const mergedProps = mergeProps<typeof Input>(fieldProps, userProps)

  return (
    <div className="grid gap-layout-xxs">
      <label htmlFor={control.id}>{label}</label>
      <Input
        dir={type === 'tel' ? 'ltr' : 'auto'}
        {...mergedProps}
        className={cn(className)}
        type={type}
      />
      <FieldError {...feedback} />
    </div>
  )
}
