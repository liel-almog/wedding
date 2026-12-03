import { queryOptions } from '@tanstack/react-query'

export type Answer = {
  status: 'attending' | 'declined' | 'cancelled'
  note?: string
  dietaryNeeds?: string
  companionName?: string
  companionDietaryNeeds?: string
}
export type Guest = {
  invitationId: number
  revision: number
  recipientName: string
  plusOneAllowed: boolean
  answer: Answer | null
}

type Token = () => Promise<string | null>
export type RegisterSession = {
  sessionId: string
  getToken: Token
}
export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}
async function request<T>(
  getToken: Token,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await getToken()
  if (!token) throw new Error('Your session expired. Please sign in again.')
  const response = await fetch(
    new URL(path, import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080'),
    {
      ...init,
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      },
    },
  )
  if (!response.ok) {
    const message =
      response.status === 409
        ? 'This invitation changed. Review the latest reply before editing again.'
        : (await response.json().catch(() => null))?.error
    throw new RequestError(
      response.status,
      message || `Request failed (HTTP ${response.status}). Please try again.`,
    )
  }
  return response.json()
}
export const guestOptions = (session: string, token: Token) =>
  queryOptions({
    queryKey: ['register', session, 'guests'],
    queryFn: ({ signal }) => request<Guest[]>(token, '/api/guest', { signal }),
  })
export const profileOptions = (session: string, token: Token) =>
  queryOptions({
    queryKey: ['register', session, 'profile'],
    queryFn: ({ signal }) =>
      request<{
        first_name: string | null
        last_name: string | null
        username: string | null
      }>(token, '/api/me', { signal }),
  })
export const saveReply = (token: Token, guest: Guest, answer: Answer) =>
  request<Guest[]>(token, '/api/guest/rsvp/batch', {
    method: 'PUT',
    body: JSON.stringify({
      updates: [
        { invitationId: guest.invitationId, revision: guest.revision, answer },
      ],
    }),
  })
