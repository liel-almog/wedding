import { Checkbox } from '#/components/ui/checkbox'
import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { FieldError } from './FieldError'
import type { ControlProps } from './form-context'
import { useControl, useFieldContext } from './form-context'

interface CheckboxFieldProps extends ControlProps<
  typeof Checkbox,
  'className'
> {
  className?: string
}

export function CheckboxField(props: CheckboxFieldProps) {
  const { label, control, feedback, rest } = useControl<boolean, typeof props>(
    props,
  )
  const { className, ...userProps } = rest

  const field = useFieldContext<boolean>()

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
