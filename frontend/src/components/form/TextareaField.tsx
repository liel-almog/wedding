import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { Textarea } from '../ui/textarea'
import { FieldError } from './FieldError'
import { inputClass, useControl } from './form-context'
import type { ControlProps, FieldProps } from './form-context'

interface TextareaFieldProps
  extends FieldProps<string>, ControlProps<typeof Textarea> {}

export function TextareaField(props: TextareaFieldProps) {
  const { field, label, description, className, rows = 3, ...rest } = props
  const { control, feedback } = useControl(props)
  return (
    <div className="grid gap-layout-xxs">
      <label htmlFor={control.id}>{label}</label>
      <Textarea
        dir="auto"
        {...mergeProps<typeof Textarea>(rest, {
          ...control,
          onChange: (event) => field.handleChange(event.target.value),
        })}
        className={cn(inputClass, className)}
        rows={rows}
        value={field.state.value}
      />
      <FieldError {...feedback} />
    </div>
  )
}
