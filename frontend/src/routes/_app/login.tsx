import { createFileRoute } from '@tanstack/react-router'
import { LoginPage } from '#/pages/LoginPage'
import { getReturnTo } from '#/lib/navigation'

export const Route = createFileRoute('/_app/login')({
  validateSearch: (search): { returnTo?: string } => ({
    returnTo: getReturnTo(search.returnTo),
  }),
  component: LoginPage,
})
