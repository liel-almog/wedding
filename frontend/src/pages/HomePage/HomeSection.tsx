import { useId } from 'react'
import type { PropsWithChildren } from 'react'
import type { LucideIcon } from 'lucide-react'

type HomeSectionProps = PropsWithChildren<{ title: string; icon: LucideIcon }>

// The shared card frame, so every home page section looks the same.
export function HomeSection({ title, icon: Icon, children }: HomeSectionProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-panel border border-divider bg-canvas p-layout-lg text-center shadow-panel sm:p-layout-xl"
    >
      <span className="mx-auto grid size-10 place-items-center rounded-full bg-primary-subtle text-primary-deep">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2
        id={titleId}
        className="mt-layout-sm font-serif font-normal tracking-normal"
      >
        {title}
      </h2>
      <div className="mt-layout-md">{children}</div>
    </section>
  )
}
