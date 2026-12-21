import { mergeProps } from '@base-ui/react/merge-props'
import type { ComponentProps } from 'react'
import { fieldErrors, useFieldIds, useFieldContext } from './form-context'
import type { ControlProps } from './form-context'
import { Field, FieldDescription, FieldError, FieldLabel } from '../ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

interface SelectFieldProps<T extends string> extends ControlProps<
  typeof SelectTrigger,
  'onChange'
> {
  options: Record<string, T>
  placeholder?: string
  labels?: Partial<Record<NoInfer<T>, string>>
  required?: boolean
}

export function SelectField<T extends string>(props: SelectFieldProps<T>) {
  const field = useFieldContext<T>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  const { id, descriptionId, errorId, describedBy } = useFieldIds(
    props,
    isInvalid,
  )
  const { label, description, options, placeholder, labels, ...userProps } =
    props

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
          aria-describedby={describedBy}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          // className="motion-reduce:animate-none!"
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
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {isInvalid && (
        <FieldError
          id={errorId}
          errors={fieldErrors(field.state.meta.errors)}
        />
      )}
    </Field>
  )
}
