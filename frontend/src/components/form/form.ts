import { createFormHook } from '@tanstack/react-form'
import { fieldContext, formContext } from './form-context'
import { CheckboxField } from './CheckboxField'
import { SelectField } from './SelectField'
import { InputField } from './InputField'
import { TextareaField } from './TextareaField'

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { CheckboxField, SelectField, InputField, TextareaField },
  formComponents: {},
})
