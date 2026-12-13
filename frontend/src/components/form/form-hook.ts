import { createFormHook } from '@tanstack/react-form'
import { CheckboxField } from './checkbox-field'
import { FormError, FormStatus } from './form-feedback'
import { FormElement, FormFieldset } from './form-element'
import { fieldContext, formContext } from './form-context'
import { SelectField } from './select-field'
import { SubmitButton } from './submit-button'
import { TextAreaField } from './textarea-field'
import { TextField } from './text-field'

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, TextAreaField, SelectField, CheckboxField },
  formComponents: {
    SubmitButton,
    FormError,
    FormStatus,
    FormElement,
    FormFieldset,
  },
})
