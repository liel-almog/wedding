import { createFileRoute } from '@tanstack/react-router'
import { AdminPage } from '#/pages/AdminPage'

export const Route = createFileRoute('/_app/_auth/admin')({ component: AdminPage })
