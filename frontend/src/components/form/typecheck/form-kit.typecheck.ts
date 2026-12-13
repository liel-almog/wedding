// Compile-time only: proves the typed form kit rejects bad paths and values.
// Imported by nothing and never rendered; `npx tsc --noEmit` is the test.
import { formOptions } from '@tanstack/react-form'
import {
  useAppForm,
  withFieldGroup,
  withForm,
} from '#/components/form/form-hook'

interface FixtureValues {
  name: string
  companion: { name: string; phone: string }
  companions: { name: string }[]
  items: { name: string; qty: number }[]
}

const defaultValues: FixtureValues = {
  name: '',
  companion: { name: '', phone: '' },
  companions: [{ name: '' }],
  items: [{ name: '', qty: 1 }],
}

export const fixtureOptions = formOptions({ defaultValues })

export function useFixtureForm() {
  const form = useAppForm(fixtureOptions)

  // Nested object paths and array-of-object paths are accepted.
  const nestedField = form.AppField({
    name: 'companion.name',
    children: (field) => {
      const value: string = field.state.value
      return value
    },
  })
  const indexedField = form.AppField({
    name: 'companions[0].name',
    children: (field) => {
      const value: string = field.state.value
      return value
    },
  })
  const arrayField = form.AppField({
    name: 'companions',
    mode: 'array',
    children: (field) => {
      void field.pushValue({ name: '' })
      void field.removeValue(0)
      // @ts-expect-error pushValue must receive a companion with a string name
      void field.pushValue({ nme: '' })
      return null
    },
  })

  // Values read back from a path have the declared type.
  const qty: number = form.getFieldValue('items[1].qty')
  const phone: string = form.getFieldValue('companion.phone')
  // @ts-expect-error a numeric quantity cannot be read as a string
  const qtyAsString: string = form.getFieldValue('items[1].qty')

  // Bad paths are compile errors.
  const typoNested = form.AppField({
    // @ts-expect-error companion has no field called nme
    name: 'companion.nme',
    children: () => null,
  })
  const typoIndexed = form.AppField({
    // @ts-expect-error companions items have no field called nme
    name: 'companions[0].nme',
    children: () => null,
  })
  const tooDeep = form.AppField({
    // @ts-expect-error qty is a number, so it has no nested x property
    name: 'items[0].qty.x',
    children: () => null,
  })

  // Wrong value types are compile errors.
  form.setFieldValue('companion.name', 'Dana')
  // @ts-expect-error companion.name is a string, not a number
  form.setFieldValue('companion.name', 123)
  void form.pushFieldValue('companions', { name: 'Dana' })
  // @ts-expect-error a companion name must be a string
  void form.pushFieldValue('companions', { name: 1 })

  return {
    nestedField,
    indexedField,
    arrayField,
    qty,
    phone,
    qtyAsString,
    typoNested,
    typoIndexed,
    tooDeep,
  }
}

// A reusable field group over the companion object.
export const CompanionGroup = withFieldGroup({
  defaultValues: { name: '', phone: '' },
  props: { title: '' },
  render: function Render({ group, title }) {
    const heading: string = title
    // @ts-expect-error the group only has name and phone fields
    group.AppField({ name: 'email', children: () => null })
    return group.AppField({
      name: 'name',
      children: () => heading,
    })
  },
})

export function useFieldGroupFixture() {
  const form = useAppForm(fixtureOptions)

  const valid = CompanionGroup({
    form,
    fields: 'companion',
    title: 'Companion',
  })
  const invalidPath = CompanionGroup({
    form,
    // @ts-expect-error nothing at this path has the name and phone shape
    fields: 'items',
    title: 'Companion',
  })
  // @ts-expect-error the required title prop is missing
  const missingProp = CompanionGroup({ form, fields: 'companion' })

  return { valid, invalidPath, missingProp }
}

// withForm accepts the same options object as useAppForm.
export const FixtureSection = withForm({
  ...fixtureOptions,
  props: { heading: '' },
  render: function Render({ form, heading }) {
    return form.AppField({
      name: 'companion.phone',
      children: () => heading,
    })
  },
})

export function useWithFormFixture() {
  const form = useAppForm(fixtureOptions)
  return FixtureSection({ form, heading: 'Companion' })
}
