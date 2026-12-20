import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { FieldError } from './FieldError'
import { useControl } from './form-context'
import type { ControlProps, FieldProps } from './form-context'
import { Checkbox } from '#/components/ui/checkbox'

interface CheckboxFieldProps
  extends FieldProps<boolean>, ControlProps<typeof Checkbox, 'className'> {
  className?: string
}

export function CheckboxField(props: CheckboxFieldProps) {
  const { field, label, control, feedback, rest } = useControl(props)
  const { className, ...userProps } = rest

  const fieldProps: ComponentProps<typeof Checkbox> = {
    ...control,
    checked: field.state.value,
    onCheckedChange: field.handleChange,
  }

  const mergedProps = mergeProps<typeof Checkbox>(fieldProps, userProps)

  return (
    <div>
      <label
        htmlFor={control.id}
        className="flex min-h-11 items-center gap-layout-xs text-body"
      >
        <Checkbox
          {...mergedProps}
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
