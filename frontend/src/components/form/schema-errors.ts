import type { z } from 'zod'

export interface SchemaErrors {
  form?: string
  fields: Record<string, string>
}

// Names a zod issue path the way TanStack names fields:
// ['companions', 0, 'name'] becomes 'companions[0].name'.
function formatFieldName(path: readonly PropertyKey[]): string {
  let name = ''
  for (const segment of path) {
    if (typeof segment === 'number') {
      name += `[${segment}]`
    } else {
      name += name === '' ? String(segment) : `.${String(segment)}`
    }
  }
  return name
}

// Validates a form value with a zod schema and returns plain strings: the
// first message per field, and root issues as `form`. Strings compare by
// value, so a field's error does not re-render while another field is edited
// (raw zod issues are a new array on every run). Use it as `onDynamic`.
export function schemaErrors(
  schema: z.ZodType,
  value: unknown,
): SchemaErrors | undefined {
  const result = schema.safeParse(value)
  if (result.success) return undefined

  const errors: SchemaErrors = { fields: {} }
  for (const issue of result.error.issues) {
    const name = formatFieldName(issue.path)
    if (name === '') {
      errors.form ??= issue.message
    } else {
      errors.fields[name] ??= issue.message
    }
  }
  return errors
}
