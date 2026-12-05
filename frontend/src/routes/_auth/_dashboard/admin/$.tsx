import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/_dashboard/admin/$')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_auth/_dashboard/admin/$"!</div>
}
