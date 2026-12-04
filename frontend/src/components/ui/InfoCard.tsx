import type { LucideIcon } from 'lucide-react'
import type { PropsWithChildren } from 'react'

type InfoCardProps = PropsWithChildren<{
  icon: LucideIcon
  title: string
  text: string
}>

export function InfoCard({ icon: Icon, title, text, children }: InfoCardProps) {
  return (
    <article className="rounded-panel border border-divider bg-canvas p-5 shadow-panel sm:p-6">
      <span className="grid size-10 place-items-center rounded-field bg-primary-subtle text-primary-deep">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mt-4 font-sans text-feature-title">{title}</h2>
      <p className="mt-1 text-caption">{text}</p>
      {children}
    </article>
  )
}
