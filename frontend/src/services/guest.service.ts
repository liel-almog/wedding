import type { CreateGuestInput } from '#/models/guest/create-guest.model'
import type {
  Guest,
  GuestDetails,
  GuestListItem,
} from '#/models/guest/guest-response.model'
import type { GuestChanges } from '#/models/guest/update-guest.model'
import { createGuestSchema } from '#/models/guest/create-guest.model'
import {
  guestConflictCodes,
  guestConflictSchema,
} from '#/models/guest/guest-conflict.model'
import {
  guestDetailsSchema,
  guestListSchema,
  guestResponseSchema,
} from '#/models/guest/guest-response.model'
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

export class PhoneAlreadyExistsError extends Error {
  constructor() {
    super('Another guest already has this phone number.')
  }
}

export class GuestNotFoundError extends Error {
  constructor() {
    super('This guest no longer exists.')
  }
}

function guestError(error: unknown, fallbackMessage: string): Error {
  if (isAxiosError(error)) {
    if (error.response?.status === HttpStatusCode.NotFound) {
      return new GuestNotFoundError()
    }

    if (error.response?.status === HttpStatusCode.Conflict) {
      const conflict = guestConflictSchema.safeParse(error.response.data)
      switch (conflict.data?.code) {
        case guestConflictCodes.Revision:
          return new RevisionConflictError()
        case guestConflictCodes.PhoneNumber:
          return new PhoneAlreadyExistsError()
      }
    }
  }

  return errorHelper(error, fallbackMessage)
}

export interface UpdateGuestInput {
  guestId: number
  revision: number
  changes: GuestChanges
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

  async getGuestById(
    guestId: number,
    signal?: AbortSignal,
  ): Promise<GuestDetails> {
    const headers = await getAuthHeaders()
    const response = await apiInstance
      .get<unknown>(`/guests/${guestId}`, { headers, signal })
      .catch((error: unknown) => {
        throw guestError(error, 'Could not load the guest. Please try again.')
      })

    return parseResponse(guestDetailsSchema, response.data)
  },

  async updateGuest({
    guestId,
    revision,
    changes,
  }: UpdateGuestInput): Promise<Guest> {
    const headers = await getAuthHeaders()
    const response = await apiInstance
      .patch<unknown>(
        `/guests/${guestId}`,
        { ...changes, revision },
        { headers },
      )
      .catch((error: unknown) => {
        throw guestError(error, 'Could not save the guest. Please try again.')
      })

    return parseResponse(guestResponseSchema, response.data)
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
        throw guestError(error, 'Could not save the RSVP. Please try again.')
      })

    return parseResponse(guestResponseSchema, response.data)
  },
}
