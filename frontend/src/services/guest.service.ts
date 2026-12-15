import { getToken } from '@clerk/react'
import type {
  CreateGuestInput,
  Guest,
  GuestListItem,
} from '#/models/guest.model'
import {
  createGuestSchema,
  guestListSchema,
  guestResponseSchema,
} from '#/models/guest.model'
import {
  apiInstance,
  AuthError,
  errorHelper,
  parseResponse,
} from './index.service'

async function getAuthHeaders() {
  const token = await getToken().catch((error: unknown) => {
    throw errorHelper(error, 'Could not verify your session. Please try again.')
  })
  if (!token) throw new AuthError()

  return { Authorization: `Bearer ${token}` }
}

export const guestService = {
  async listGuests(): Promise<GuestListItem[]> {
    const headers = await getAuthHeaders()
    const response = await apiInstance
      .get<unknown>('/guests', { headers })
      .catch((error: unknown) => {
        throw errorHelper(error, 'Could not load guests. Please try again.')
      })

    return parseResponse(guestListSchema, response.data)
  },

  async createGuest(input: CreateGuestInput): Promise<Guest> {
    const data = createGuestSchema.safeParse(input)
    if (!data.success) {
      throw new Error('Check the guest details and try again.')
    }

    const headers = await getAuthHeaders()
    const response = await apiInstance
      .post<unknown>('/guests', data.data, {
        headers,
      })
      .catch((error: unknown) => {
        throw errorHelper(error, 'Could not add the guest. Please try again.')
      })

    return parseResponse(guestResponseSchema, response.data)
  },
}
