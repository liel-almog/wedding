import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Field, FieldLabel } from '../ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import type { ControlField, ControlProps } from './form-context'
import { inputClass, useFormIds } from './form-context'
import { CustomFieldFooter } from './CustomFieldError'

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
          if (value !== null) field.handleChange(value)
        }}
      >
        <SelectTrigger
          {...mergedProps}
          id={id}
          aria-invalid={isInvalid}
          aria-describedby={descriptionId}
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
      <CustomFieldFooter
        descriptionId={descriptionId}
        description={description}
        errorId={errorId}
        errors={field.state.meta.errors}
        isInvalid={isInvalid}
      />
    </Field>
  )
}
