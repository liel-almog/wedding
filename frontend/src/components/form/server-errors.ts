import type { AnyFormApi } from '@tanstack/react-form'

export interface ServerFormErrors<TField extends string = string> {
  form?: string
  fields: Partial<Record<TField, string>>
}

type ErrorMap = Parameters<AnyFormApi['setErrorMap']>[0]

// A key of our own, because TanStack clears the built-in `onServer` key on
// every blur. Nothing in TanStack touches this key, so the error stays until
// `clearServerErrors` runs (on an edit or a new submit).
const serverErrorKey = 'onServerResponse'

// `setErrorMap` only types the built-in keys, so the entry is assigned.
function setServerErrorMap(
  form: AnyFormApi,
  value: {
    form: string | undefined
    fields: Record<string, string | undefined>
  },
): void {
  const errorMap: ErrorMap = {}
  Object.assign(errorMap, { [serverErrorKey]: value })
  form.setErrorMap(errorMap)
}

function hasServerError(errors: object | undefined): boolean {
  if (errors === undefined) return false
  return Object.entries(errors).some(
    ([key, error]) => key === serverErrorKey && error !== undefined,
  )
}

export function applyServerErrors<TField extends string>(
  form: AnyFormApi,
  errors: ServerFormErrors<TField>,
): void {
  setServerErrorMap(form, { form: errors.form, fields: errors.fields })
}

// Removes errors set by `applyServerErrors`. Does nothing when there are none,
// so calling it on every keystroke costs no re-render.
export function clearServerErrors(form: AnyFormApi): void {
  const hasAny =
    hasServerError(form.state.errorMap) ||
    Object.values(form.state.fieldMeta).some((meta) =>
      hasServerError(meta?.errorMap),
    )
  if (hasAny) setServerErrorMap(form, { form: undefined, fields: {} })
}
