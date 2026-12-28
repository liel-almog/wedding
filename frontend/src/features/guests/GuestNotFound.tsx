import { buttonVariants } from '#/components/ui/button'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'

export function GuestNotFound() {
  return (
    <section className="mx-auto flex max-w-[42rem] flex-col items-start gap-layout-md py-12">
      <h1>Guest not found</h1>
      <p>This guest does not exist, or the link is wrong.</p>
      <Link
        to="/admin"
        className={cn(buttonVariants({ variant: 'outline' }), 'min-h-11')}
      >
        Back to guest list
      </Link>
    </section>
  )
}
