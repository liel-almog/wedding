import type { PropsWithChildren } from 'react'
import type { QueryClient } from '@tanstack/react-query'
import { AuthProvider } from './AuthProvider'
import { QueryProvider } from './QueryProvider'

export function GlobalProvider({
  children,
  queryClient,
}: PropsWithChildren<{ queryClient: QueryClient }>) {
  return (
    <AuthProvider>
      <QueryProvider queryClient={queryClient}>{children}</QueryProvider>
    </AuthProvider>
  )
}
