import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { FieldError } from './FieldError'
import { useControl } from './form-context'
import type { ControlProps, FieldProps } from './form-context'
import { Checkbox } from '#/components/ui/checkbox'

interface CheckboxFieldProps
  extends FieldProps<boolean>, ControlProps<typeof Checkbox, 'className'> {
  className?: string
}

export function CheckboxField(props: CheckboxFieldProps) {
  const { field, label, description, className, ...rest } = props
  const { control, feedback } = useControl(props)
  return (
    <div>
      <label
        htmlFor={control.id}
        className="flex min-h-11 items-center gap-layout-xs text-body"
      >
        <Checkbox
          {...mergeProps<typeof Checkbox>(rest, {
            ...control,
            onCheckedChange: (checked) => field.handleChange(checked),
          })}
          checked={field.state.value}
          className={cn(
            'border-control-border focus-visible:ring-primary data-checked:text-canvas',
            className,
          )}
        />
        {label}
      </label>
      <FieldError {...feedback} />
    </div>
  )
}
