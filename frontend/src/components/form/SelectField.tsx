import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { FieldError } from './FieldError'
import { inputClass, useControl } from './form-context'
import type { ControlProps, FieldProps } from './form-context'

interface SelectFieldProps<T extends string>
  extends FieldProps<T>, ControlProps<'select', 'multiple'> {
  options: Record<string, NoInfer<T>>
  placeholder?: string
  labels?: Partial<Record<NoInfer<T>, string>>
}

export function SelectField<T extends string>(props: SelectFieldProps<T>) {
  const {
    field,
    label,
    description,
    className,
    options,
    placeholder,
    labels,
    ...rest
  } = props
  const { control, feedback } = useControl(props)
  const entries = Object.entries<T>(options)
  return (
    <div className="grid gap-layout-xxs">
      <label htmlFor={control.id}>{label}</label>
      <select
        {...mergeProps<'select'>(rest, {
          ...control,
          onChange: (event) => {
            const option = entries.find(
              ([, value]) => value === event.target.value,
            )
            if (option) field.handleChange(option[1])
          },
        })}
        className={cn(inputClass, className)}
        value={field.state.value}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {entries.map(([text, value]) => (
          <option key={value} value={value}>
            {labels?.[value] ?? text}
          </option>
        ))}
      </select>
      <FieldError {...feedback} />
    </div>
  )
}
