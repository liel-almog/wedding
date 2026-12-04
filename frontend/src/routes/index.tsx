import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '#/pages/HomePage/HomePage'

// Public: renders at once, without waiting for Clerk.
export const Route = createFileRoute('/')({ component: HomePage })
