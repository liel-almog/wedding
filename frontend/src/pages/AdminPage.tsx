import { GuestList } from '#/features/guests/GuestList'

export function AdminPage() {
  return (
    <section className="mx-auto max-w-[57rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))] md:flex md:h-full md:flex-col">
      <GuestList />
    </section>
  )
}
