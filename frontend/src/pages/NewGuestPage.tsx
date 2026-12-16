import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { z } from 'zod'
import { Button, buttonVariants } from '#/components/ui/button'
import { Checkbox } from '#/components/ui/checkbox'
import { toast } from '#/components/ui/toast'
import { createGuestMutation } from '#/features/guests/mutations'
import { guestName } from '#/features/guests/utils'
import type { CreateGuestInput } from '#/models/guest.model'
import {
  affiliationOptions,
  languageOptions,
  createGuestSchema,
  createRsvpOptions,
  rsvpLabels,
} from '#/models/guest.model'

const inputClass =
  'min-h-11 w-full rounded-field border border-control-border bg-canvas px-layout-sm py-layout-xs text-body aria-invalid:border-danger'

const nameFields = [
  {
    name: 'firstName',
    label: 'First name',
    autoComplete: 'section-guest given-name',
  },
  {
    name: 'lastName',
    label: 'Last name (optional)',
    autoComplete: 'section-guest family-name',
  },
] as const

const selectFields = [
  {
    name: 'affiliation',
    label: 'Guest affiliation',
    options: affiliationOptions,
    defaultValue: '',
  },
  {
    name: 'language',
    label: 'Invitation language',
    options: languageOptions,
    defaultValue: languageOptions.Hebrew,
  },
  {
    name: 'rsvp',
    label: 'RSVP',
    options: createRsvpOptions,
    defaultValue: createRsvpOptions.AwaitingReply,
  },
] as const

const optionalFields = [
  { name: 'customMessage', label: 'Custom invitation message (optional)' },
  { name: 'notes', label: 'Notes (optional)' },
  { name: 'allergies', label: 'Allergies (optional)' },
] as const

export function NewGuestPage() {
  const mutation = useMutation(createGuestMutation())
  const submitting = useRef(false)
  const [errors, setErrors] = useState<
    Partial<Record<keyof CreateGuestInput, string[]>>
  >({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const result = createGuestSchema.safeParse({
      ...Object.fromEntries(formData),
      plusOneAllowed: formData.has('plusOneAllowed'),
    })
    mutation.reset()

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error)
      setErrors(fieldErrors)
      const firstInvalidField = result.error.issues[0]?.path[0]
      if (typeof firstInvalidField === 'string') {
        const control = form.elements.namedItem(firstInvalidField)
        if (control instanceof HTMLElement) control.focus()
      }
      return
    }

    setErrors({})
    submitting.current = true
    mutation.mutate(result.data, {
      onSuccess: (guest) => {
        form.reset()
        toast.add({
          type: 'success',
          title: 'Guest added',
          description: guestName(guest),
        })
      },
      onError: (error) => {
        toast.add({
          type: 'error',
          title: 'Could not add guest',
          description:
            error.message || 'Something went wrong. Please try again.',
          priority: 'high',
        })
      },
      onSettled: () => {
        submitting.current = false
      },
    })
  }

  function fieldError(field: keyof CreateGuestInput) {
    const message = errors[field]?.[0]
    return message ? (
      <p id={`${field}-error`} className="text-caption text-danger">
        {message}
      </p>
    ) : null
  }

  return (
    <section className="mx-auto max-w-[42rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <h1>Add guest</h1>
      <form className="mt-layout-lg" noValidate onSubmit={submit}>
        <fieldset disabled={mutation.isPending} className="grid gap-layout-md">
          <div className="grid items-start gap-layout-md sm:grid-cols-2">
            {nameFields.map(({ name, label, autoComplete }) => (
              <div key={name} className="grid gap-layout-xxs">
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  name={name}
                  className={inputClass}
                  autoComplete={autoComplete}
                  required={name === 'firstName'}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                />
                {fieldError(name)}
              </div>
            ))}
          </div>

          <div className="grid gap-layout-xxs">
            <label htmlFor="phoneNumber">Phone number</label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              className={inputClass}
              type="tel"
              autoComplete="section-guest tel"
              required
              aria-invalid={Boolean(errors.phoneNumber)}
              aria-describedby={
                errors.phoneNumber ? 'phoneNumber-error' : 'phoneNumber-help'
              }
            />
            {errors.phoneNumber ? (
              fieldError('phoneNumber')
            ) : (
              <p id="phoneNumber-help" className="text-caption">
                Use the international format, for example +972502345678.
              </p>
            )}
          </div>

          <div className="grid items-start gap-layout-md sm:grid-cols-3">
            {selectFields.map(({ name, label, options, defaultValue }) => (
              <div key={name} className="grid gap-layout-xxs">
                <label htmlFor={name}>{label}</label>
                <select
                  id={name}
                  name={name}
                  className={inputClass}
                  defaultValue={defaultValue}
                  required
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                >
                  {name === 'affiliation' ? (
                    <option value="" disabled>
                      Select affiliation
                    </option>
                  ) : null}
                  {Object.entries(options).map(([text, value]) => (
                    <option key={value} value={value}>
                      {value === createRsvpOptions.AwaitingReply
                        ? rsvpLabels[createRsvpOptions.AwaitingReply]
                        : text}
                    </option>
                  ))}
                </select>
                {fieldError(name)}
              </div>
            ))}
          </div>

          <div className="flex min-h-11 items-center gap-layout-xs text-body">
            <Checkbox
              id="plusOneAllowed"
              name="plusOneAllowed"
              className="border-control-border focus-visible:ring-primary data-checked:text-canvas"
            />
            <label htmlFor="plusOneAllowed">
              Allow this guest to bring a plus-one
            </label>
          </div>

          {optionalFields.map(({ name, label }) => (
            <div key={name} className="grid gap-layout-xxs">
              <label htmlFor={name}>{label}</label>
              <textarea
                id={name}
                name={name}
                className={inputClass}
                rows={3}
                dir="auto"
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
              />
              {fieldError(name)}
            </div>
          ))}
        </fieldset>

        {mutation.isError ? (
          <p role="alert" className="mt-layout-md text-danger">
            {mutation.error.message}
          </p>
        ) : null}
        <div role="status">
          {mutation.isSuccess ? (
            <p className="mt-layout-md text-success">
              Guest added. Guest ID {mutation.data.id}.
            </p>
          ) : null}
        </div>

        <div className="mt-layout-lg flex flex-wrap gap-layout-xs">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Adding guest…' : 'Add guest'}
          </Button>
          <Link to="/admin" className={buttonVariants({ variant: 'ghost' })}>
            Back to guest list
          </Link>
        </div>
      </form>
    </section>
  )
}
