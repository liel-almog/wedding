import { Separator } from '#/components/ui/separator'
import { EditGuestForm } from '#/features/guests/EditGuestForm/EditGuestForm'
import { guestByIdQuery } from '#/features/guests/queries'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

const route = getRouteApi('/_auth/_admin/guests/$guestId/edit')

export function EditGuestPage() {
  const { guestId } = route.useParams()
  const {
    data: guest,
    error,
    isFetching,
    refetch,
  } = useSuspenseQuery(guestByIdQuery(guestId))

  return (
    <section className="mx-auto flex max-w-[42rem] flex-col gap-layout-lg py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <header className="flex flex-col gap-layout-xs">
        <h1>Edit guest</h1>
        <p>Change the guest's details, invitation and reply.</p>
      </header>
      <Separator />
      <EditGuestForm
        key={`${guest.id}-${guest.revision}`}
        guest={guest}
        reloadError={error}
        isReloading={isFetching}
        onReload={() => void refetch()}
      />
    </section>
  )
}
