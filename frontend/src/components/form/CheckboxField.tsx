import { Checkbox } from '#/components/ui/checkbox'
import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { CustomFieldError } from './CustomFieldError'
import type { ControlProps } from './form-context'
import { useControl, useFieldContext } from './form-context'
import { Field, FieldLabel } from '../ui/field'

interface CheckboxFieldProps extends ControlProps<
  typeof Checkbox,
  'className'
> {
  className?: string
}

export function CheckboxField(props: CheckboxFieldProps) {
  const field = useFieldContext<boolean>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  const { label, control, feedback, rest } = useControl<boolean, typeof props>(
    props,
    isInvalid,
  )

  const { className, ...userProps } = rest

  const fieldProps: ComponentProps<typeof Checkbox> = {
    ...control,
    checked: field.state.value,
    onCheckedChange: field.handleChange,
    onBlur: field.handleBlur,
  }

  const mergedProps = mergeProps<typeof Checkbox>(fieldProps, userProps)

  return (
    <div>
      <Field orientation="horizontal">
        <Checkbox
          {...mergedProps}
          className={cn(
            'border-control-border focus-visible:ring-primary data-checked:text-canvas',
            className,
          )}
        />
        <FieldLabel htmlFor={control.id}>{label}</FieldLabel>
      </Field>
      <CustomFieldError {...feedback} />
    </div>
  )
}
