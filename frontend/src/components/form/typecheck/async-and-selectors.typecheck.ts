// Compile-time only: proves async validators and selectors are typed.
// Imported by nothing and never rendered; `npx tsc --noEmit` is the test.
import { formOptions, useSelector } from '@tanstack/react-form'
import { z } from 'zod'
import { asyncFieldValidators } from '#/components/form/async-validation'
import { getFirstErrorMessage } from '#/components/form/error-messages'
import { useAppForm } from '#/components/form/form-hook'
import type { SchemaErrors } from '#/components/form/schema-errors'
import { schemaErrors } from '#/components/form/schema-errors'

interface CodeValues {
  code: string
  companion: { name: string; phone: string }
}

const defaultValues: CodeValues = {
  code: '',
  companion: { name: '', phone: '' },
}

const codeOptions = formOptions({ defaultValues })

const codeSchema = z.object({ code: z.string().min(3) }).shape.code

export function useAsyncFixture() {
  const form = useAppForm(codeOptions)

  // The helper spreads next to a schema-based sync validator.
  const helperField = form.AppField({
    name: 'code',
    validators: {
      onChange: codeSchema,
      ...asyncFieldValidators<string>(async ({ value, signal }) => {
        const length: number = value.length
        const aborted: boolean = signal.aborted
        return length > 0 && aborted ? 'Stale' : undefined
      }, 300),
    },
    children: () => null,
  })

  // Raw async validator with a debounce, receiving value and signal.
  const rawField = form.AppField({
    name: 'code',
    validators: {
      onChange: codeSchema,
      onChangeAsyncDebounceMs: 400,
      onChangeAsync: async ({ value, signal }) => {
        const text: string = value
        const abort: AbortSignal = signal
        return abort.aborted ? undefined : text
      },
    },
    children: () => null,
  })

  const wrongValueType = form.AppField({
    name: 'code',
    validators: {
      onChangeAsync: async ({ value }) => {
        // @ts-expect-error the code value is a string, not a number
        const count: number = value
        return count > 0 ? undefined : 'Invalid'
      },
    },
    children: () => null,
  })

  const wrongSignalType = form.AppField({
    name: 'code',
    validators: {
      onChangeAsync: async ({ signal }) => {
        // @ts-expect-error the signal is an AbortSignal, not a string
        const label: string = signal
        return label
      },
    },
    children: () => null,
  })

  // The check helper is typed by its value parameter.
  const wrongCheckArgs = asyncFieldValidators<string>(
    // @ts-expect-error a string field cannot be checked by a number-only function
    async ({ value }: { value: number }) => (value > 0 ? undefined : 'Bad'),
  )

  return {
    helperField,
    rawField,
    wrongValueType,
    wrongSignalType,
    wrongCheckArgs,
  }
}

export function useSelectorFixture() {
  const form = useAppForm(codeOptions)

  // Subscribe selectors see the typed form state.
  const subscribed = form.Subscribe({
    selector: (state) => state.values.companion.name,
    children: (name) => {
      const text: string = name
      // @ts-expect-error the selected name is a string, not a number
      const count: number = name
      return `${text}${count}`
    },
  })
  const badSubscribe = form.Subscribe({
    // @ts-expect-error companion has no field called nme
    selector: (state) => state.values.companion.nme,
    children: () => null,
  })

  // useSelector over the store gives primitives.
  const isSubmitting: boolean = useSelector(
    form.store,
    (state) => state.isSubmitting,
  )
  const name: string = useSelector(
    form.store,
    (state) => state.values.companion.name,
  )
  // @ts-expect-error a string selection cannot be assigned to a number
  const nameAsNumber: number = useSelector(
    form.store,
    (state) => state.values.companion.name,
  )
  const badSelector = useSelector(
    form.store,
    // @ts-expect-error companion has no field called nme
    (state) => state.values.companion.nme,
  )

  // The error helper takes unknown errors and returns a plain string.
  const message: string = getFirstErrorMessage([undefined, 'Required', {}])

  return {
    subscribed,
    badSubscribe,
    isSubmitting,
    name,
    nameAsNumber,
    badSelector,
    message,
  }
}

const nestedSchema = z.object({
  name: z.string().min(1),
  companion: z.object({ phone: z.string().min(5) }),
  companions: z.array(z.object({ name: z.string().min(1) })),
})

export function useSchemaErrorsFixture() {
  // A zod object schema is accepted; the result is undefined or plain strings
  // keyed by TanStack field names such as `companions[0].name`.
  const errors: SchemaErrors | undefined = schemaErrors(nestedSchema, {
    name: '',
    companion: { phone: '1' },
    companions: [{ name: '' }],
  })
  const first: string | undefined = errors?.fields['companions[0].name']
  const root: string | undefined = errors?.form

  // It plugs in as the onDynamic validator of a form.
  const form = useAppForm({
    ...codeOptions,
    validators: { onDynamic: ({ value }) => schemaErrors(nestedSchema, value) },
  })

  // @ts-expect-error a field message is a string, not a number
  const wrongMessage: number | undefined = errors?.fields.name
  // @ts-expect-error the schema argument must be a zod schema, not a string
  const wrongSchema = schemaErrors('name', {})

  return { first, root, form, wrongMessage, wrongSchema }
}
