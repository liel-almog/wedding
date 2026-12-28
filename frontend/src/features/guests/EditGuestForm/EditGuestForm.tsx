import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button, buttonVariants } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { Spinner } from '#/components/ui/spinner'
import type { GuestDetails } from '#/models/guest/guest-response.model'
import { rsvpOptions } from '#/models/guest/guest-options.model'
import { RevisionConflictError } from '#/services/guest.service'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import type { PropsWithChildren, ReactNode } from 'react'
import {
  GuestDetailsFields,
  guestDetailsFields,
  GuestInvitationFields,
  guestInvitationFields,
  GuestNotesFields,
  guestNotesFields,
} from '../GuestFormFields'
import { useEditGuestForm } from './useEditGuestForm'

interface FormCardProps {
  title: string
  description: string
}

function FormCard({
  title,
  description,
  children,
}: PropsWithChildren<FormCardProps>) {
  return (
    <Card>
      <CardContent>
        <FieldSet>
          <FieldLegend>{title}</FieldLegend>
          <FieldDescription>{description}</FieldDescription>
          {children}
        </FieldSet>
      </CardContent>
    </Card>
  )
}

interface ReloadProps {
  reloadError: Error | null
  isReloading: boolean
  onReload: () => void
}

interface SaveErrorAlertProps extends ReloadProps {
  error: Error
}

// The alert can open below the visible part of the page. Focus scrolls to it.
const focusOnMount = (element: HTMLElement | null) => element?.focus()

function SaveErrorAlert({
  error,
  reloadError,
  isReloading,
  onReload,
}: SaveErrorAlertProps) {
  if (!(error instanceof RevisionConflictError)) {
    return (
      <Alert ref={focusOnMount} tabIndex={-1} variant="destructive">
        <AlertTitle>Could not save guest</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert ref={focusOnMount} tabIndex={-1} variant="destructive">
      <AlertTitle>This guest was changed since you opened it</AlertTitle>
      <AlertDescription>
        Your edits were not saved, but they are still in the form. Loading the
        latest version replaces them.
      </AlertDescription>
      <Button
        variant="outline"
        className="mt-layout-xs min-h-11 justify-self-start"
        disabled={isReloading}
        onClick={onReload}
      >
        {isReloading && <Spinner data-icon="inline-start" />}
        Load latest version
      </Button>
      {reloadError && (
        <AlertDescription>{reloadError.message}</AlertDescription>
      )}
    </Alert>
  )
}

interface EditGuestFormProps extends ReloadProps {
  guest: GuestDetails
}

export function EditGuestForm({
  guest,
  reloadError,
  isReloading,
  onReload,
}: EditGuestFormProps) {
  const { form, formId, handleSubmit, saveError } = useEditGuestForm(guest)

  return (
    <form.Subscribe
      selector={(state) => [state.isSubmitting, state.isDefaultValue] as const}
    >
      {([isSubmitting, isDefaultValue]) => (
        <form
          id={formId}
          className="flex flex-col gap-layout-lg"
          noValidate
          onSubmit={handleSubmit}
        >
          <FieldGroup inert={isSubmitting || isReloading}>
            <FormCard
              title="Guest details"
              description="The guest's name and phone number."
            >
              <GuestDetailsFields form={form} fields={guestDetailsFields} />
            </FormCard>
            <FormCard
              title="Invitation and RSVP"
              description="How the guest is invited, and their reply."
            >
              <GuestInvitationFields
                form={form}
                fields={guestInvitationFields}
                rsvpOptions={rsvpOptions}
                disabled={isSubmitting || isReloading}
              />
            </FormCard>
            <FormCard
              title="Notes and allergies"
              description="Anything to keep in mind for this guest."
            >
              <GuestNotesFields form={form} fields={guestNotesFields} />
            </FormCard>
          </FieldGroup>
          {saveError && (
            <SaveErrorAlert
              error={saveError}
              reloadError={reloadError}
              isReloading={isReloading}
              onReload={onReload}
            />
          )}
          <div className="flex items-center justify-between gap-layout-xs">
            <Link
              to="/admin"
              className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11')}
            >
              Cancel
            </Link>
            <Button
              type="submit"
              className="min-h-11"
              disabled={isSubmitting || isReloading || isDefaultValue}
            >
              {isSubmitting && <Spinner data-icon="inline-start" />}
              {isSubmitting ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      )}
    </form.Subscribe>
  )
}
