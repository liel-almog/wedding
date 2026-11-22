import { useAuth } from '@clerk/react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/_auth/admin')({
  component: AdminPage,
})

function AdminPage() {
  const { isSignedIn, sessionId } = useAuth()

  if (!isSignedIn) return null

  return <AdminRequest key={sessionId} />
}

function AdminRequest() {
  const { getToken } = useAuth()
  const [response, setResponse] = useState('')
  const [pending, setPending] = useState(false)

  async function callAdminAPI() {
    setResponse('')
    setPending(true)
    try {
      const token = await getToken()
      if (!token) {
        setResponse('Sign in again to call the admin API.')
        return
      }
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080'
      const result = await fetch(new URL('/api/admin', apiUrl), {
        headers: { Authorization: `Bearer ${token}` },
      })
      setResponse(`HTTP ${result.status}\n${await result.text()}`)
    } catch {
      setResponse(
        'Could not complete the request. Check your session and that the backend is running.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="space-y-4 p-8">
      <Link to="/" className="underline">
        Back to sign-in
      </Link>
      <h1 className="text-2xl font-bold">Wedding admin</h1>
      <Button onClick={callAdminAPI} disabled={pending}>
        {pending ? 'Calling API…' : 'Call admin API'}
      </Button>
      <pre role="status" className="whitespace-pre-wrap">
        {response}
      </pre>
    </main>
  )
}
