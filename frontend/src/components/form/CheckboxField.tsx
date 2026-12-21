import { Checkbox } from '#/components/ui/checkbox'
import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldContent, FieldError, FieldLabel } from '../ui/field'
import type { ControlField, ControlProps } from './form-context'
import { fieldErrors, useFormIds } from './form-context'

interface CheckboxFieldProps extends ControlProps<typeof Checkbox> {
  className?: string
  field: ControlField<boolean>
}

export function CheckboxField(props: CheckboxFieldProps) {
  const { field, ...restProps } = props
  const isInvalid =
    (field.state.meta.isBlurred || field.form.state.submissionAttempts > 0) &&
    !field.state.meta.isValid

  const { id, errorId } = useFormIds()

  const { label, description, className, ...userProps } = restProps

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
        aria-describedby={
          [userProps['aria-describedby'], isInvalid && errorId]
            .filter(Boolean)
            .join(' ') || undefined
        }
        aria-required={props.required}
        aria-busy={field.state.meta.isValidating}
        className={cn(className)}
      />
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {isInvalid && (
          <FieldError id={errorId} errors={fieldErrors(field.state.meta.errors)} />
        )}
      </FieldContent>
    </Field>
  )
}
