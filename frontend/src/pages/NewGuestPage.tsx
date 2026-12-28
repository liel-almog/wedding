import { Separator } from '#/components/ui/separator'
import { CreateGuestForm } from '#/features/guests/CreateGuestForm/CreateGuestForm'

export function NewGuestPage() {
  return (
    <section className="mx-auto flex max-w-[42rem] flex-col gap-layout-lg py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <header className="flex flex-col gap-layout-xs">
        <h1>Add guest</h1>
        <p>Enter the guest's details, invitation and reply.</p>
      </header>
      <Separator />
      <CreateGuestForm />
    </section>
  )
}
