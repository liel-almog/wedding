import { createFileRoute } from '@tanstack/react-router'
import { LoginPage } from '#/pages/LoginPage'

// Outside both shells: the login page has no header.
export const Route = createFileRoute('/login')({ component: LoginPage })
