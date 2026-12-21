import { mergeProps } from '@base-ui/react/merge-props'
import { useId } from 'react'
import type { ComponentProps } from 'react'
import { Field, FieldError, FieldLabel } from '../ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import type { ControlField, ControlProps } from './form-context'
import { fieldErrors, inputClass, useFormIds } from './form-context'
import { cn } from 'cn'

interface SelectFieldProps<T extends string> extends ControlProps<
  typeof SelectTrigger,
  'onChange'
> {
  field: ControlField<T>
  options: Record<string, NoInfer<T>>
  placeholder?: string
  labels?: Partial<Record<NoInfer<T>, string>>
  required?: boolean
}

export function SelectField<T extends string>(props: SelectFieldProps<T>) {
  const { field, ...restProps } = props

  const isInvalid =
    (field.state.meta.isBlurred || field.form.state.submissionAttempts > 0) &&
    !field.state.meta.isValid

  const { id, descriptionId, errorId } = useFormIds()

  const {
    label,
    description,
    options,
    placeholder,
    labels,
    className,
    ...userProps
  } = restProps

  const items = Object.entries<T>(options).map(([text, value]) => ({
    value,
    label: labels?.[value] ?? text,
  }))

  const triggerProps: ComponentProps<typeof SelectTrigger> = {
    onBlur: field.handleBlur,
  }

  const mergedProps = mergeProps<typeof SelectTrigger>(triggerProps, userProps)

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        name={field.name}
        items={items}
        value={field.state.value}
        onValueChange={(value) => {
          if (value) field.handleChange(value)
        }}
      >
        <SelectTrigger
          {...mergedProps}
          id={id}
          aria-invalid={isInvalid}
          aria-required={props.required}
          aria-busy={field.state.meta.isValidating}
          className={cn(inputClass, className)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="motion-reduce:animate-none!"
        >
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {isInvalid && (
        <FieldError
          id={errorId}
          errors={fieldErrors(field.state.meta.errors)}
        />
      )}
    </Field>
  )
}
