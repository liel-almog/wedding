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
import { HttpStatusCode, isAxiosError } from 'axios'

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

  // Only the reply is sent, so the server leaves every other field as it is.
  async updateRsvp({
    guestId,
    revision,
    rsvp,
  }: UpdateRsvpInput): Promise<Guest> {
    const headers = await getAuthHeaders()
    const response = await apiInstance
      .patch<unknown>(`/guests/${guestId}`, { revision, rsvp }, { headers })
      .catch((error: unknown) => {
        if (
          isAxiosError(error) &&
          error.response?.status === HttpStatusCode.Conflict
        ) {
          throw new RevisionConflictError()
        }
        throw errorHelper(error, 'Could not save the RSVP. Please try again.')
      })

    return parseResponse(guestResponseSchema, response.data)
  },
}
