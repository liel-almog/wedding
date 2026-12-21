import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '../ui/field'
import { Textarea } from '../ui/textarea'
import type { ControlProps } from './form-context'
import {
  inputClass,
  fieldErrors,
  useFieldIds,
  useFieldContext,
} from './form-context'

interface TextareaFieldProps extends ControlProps<typeof Textarea> {}

export function TextareaField(props: TextareaFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  const { id, errorId, describedBy } = useFieldIds(props, isInvalid)
  const { label, description, className, ...userProps } = props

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
        aria-required={props.required}
        aria-busy={field.state.meta.isValidating}
        aria-describedby={describedBy}
        className={cn(inputClass, className)}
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
