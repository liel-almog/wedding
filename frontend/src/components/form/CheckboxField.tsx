import { Checkbox } from '#/components/ui/checkbox'
import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import { useId } from 'react'
import type { ComponentProps } from 'react'
import { Field, FieldLabel } from '../ui/field'
import type { ControlProps } from './form-context'
import { useFieldContext } from './form-context'

interface CheckboxFieldProps extends ControlProps<
  typeof Checkbox,
  'className'
> {
  className?: string
}

export function CheckboxField(props: CheckboxFieldProps) {
  const field = useFieldContext<boolean>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  const id = useId()

  const { label, description, className, ...userProps } = props

  const fieldProps: ComponentProps<typeof Checkbox> = {
    onBlur: field.handleBlur,
    checked: field.state.value,
    onCheckedChange: field.handleChange,
  }

  const mergedProps = mergeProps<typeof Checkbox>(fieldProps, userProps)

  return (
    <Field data-invalid={isInvalid} orientation="horizontal">
      <Checkbox
        {...mergedProps}
        id={id}
        aria-invalid={isInvalid}
        aria-required={props.required}
        aria-busy={field.state.meta.isValidating}
        className={cn(className)}
      />
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
    </Field>
  )
}
