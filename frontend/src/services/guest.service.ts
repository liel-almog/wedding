import { getToken } from '@clerk/react'
import { isAxiosError } from 'axios'
import type { CreateGuestInput, Guest } from '#/models/guest.model'
import { createGuestSchema, guestResponseSchema } from '#/models/guest.model'
import { ApiError } from './api-error'
import { apiInstance, errorHelper, parseResponse } from './index.service'

const sessionExpired = 'Your session expired. Sign in again to add a guest.'

export const guestService = {
  async createGuest(input: CreateGuestInput): Promise<Guest> {
    const data = createGuestSchema.safeParse(input)
    if (!data.success) {
      throw new Error('Check the guest details and try again.')
    }

    const token = await getToken().catch((error: unknown) => {
      throw errorHelper(
        error,
        'Could not verify your session. Please try again.',
      )
    })
    if (!token) throw new Error(sessionExpired)

    const response = await apiInstance
      .post<unknown>('/guests', data.data, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .catch((error: unknown) => {
        const status = isAxiosError(error) ? error.response?.status : undefined
        if (status === 401 || status === 403) {
          throw new ApiError(sessionExpired, status)
        }

        throw errorHelper(error, 'Could not add the guest. Please try again.')
      })

    return parseResponse(guestResponseSchema, response.data)
  },
}
