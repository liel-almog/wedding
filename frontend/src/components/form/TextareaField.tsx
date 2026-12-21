import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldError, FieldLabel } from '../ui/field'
import { Textarea } from '../ui/textarea'
import type { ControlField, ControlProps } from './form-context'
import { fieldErrors, inputClass, useFormIds } from './form-context'

interface TextareaFieldProps extends ControlProps<typeof Textarea> {
  field: ControlField<string>
}

export function TextareaField(props: TextareaFieldProps) {
  const { field, ...restProps } = props

  const isInvalid =
    (field.state.meta.isBlurred || field.form.state.submissionAttempts > 0) &&
    !field.state.meta.isValid

  const { id, descriptionId, errorId } = useFormIds()

  const { label, description, className, ...userProps } = restProps

  const fieldProps: ComponentProps<typeof Textarea> = {
    onBlur: field.handleBlur,
    value: field.state.value,
    onChange: (event) => field.handleChange(event.target.value),
  }

  const mergedProps = mergeProps<typeof Textarea>(fieldProps, userProps)

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        dir="auto"
        {...mergedProps}
        id={id}
        aria-invalid={isInvalid}
        aria-describedby={descriptionId}
        aria-required={props.required}
        aria-busy={field.state.meta.isValidating}
        className={cn(inputClass, 'resize-none', className)}
      />
      {isInvalid && (
        <FieldError
          id={errorId}
          errors={fieldErrors(field.state.meta.errors)}
        />
      )}
    </Field>
  )
}
