import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { Input } from '../ui/input'
import { FieldError } from './FieldError'
import { inputClass, useControl } from './form-context'
import type { ControlProps, FieldProps } from './form-context'

interface InputFieldProps
  extends FieldProps<string>, ControlProps<typeof Input> {}

export function InputField(props: InputFieldProps) {
  const { field, label, description, className, type = 'text', ...rest } = props
  const { control, feedback } = useControl(props)
  return (
    <div className="grid gap-layout-xxs">
      <label htmlFor={control.id}>{label}</label>
      <Input
        dir={type === 'tel' ? 'ltr' : 'auto'}
        {...mergeProps<typeof Input>(rest, {
          ...control,
          onChange: (event) => field.handleChange(event.target.value),
        })}
        className={cn(inputClass, className)}
        type={type}
        value={field.state.value}
      />
      <FieldError {...feedback} />
    </div>
  )
}
