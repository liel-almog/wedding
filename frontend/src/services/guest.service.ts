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
  getAuthHeaders,
  errorHelper,
  parseResponse,
} from './index.service'

export class RevisionConflictError extends Error {
  constructor() {
    super('This guest was changed since you opened it.')
  }
}

export interface UpdateRsvpInput {
  guestId: number
  revision: number
  rsvp: GuestListItem['rsvp']
}

export const guestService = {
  async listGuests(signal?: AbortSignal): Promise<GuestListItem[]> {
    const headers = await getAuthHeaders()
    const response = await apiInstance
      .get<unknown>('/guests', { headers, signal })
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

  async updateRsvp(_input: UpdateRsvpInput): Promise<Guest> {
    throw new Error('Not implemented yet')
  },
}
