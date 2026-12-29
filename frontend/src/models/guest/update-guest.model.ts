import type { z } from 'zod'
import { guestSchema } from '#/models/guest/guest.model'

// Built without createGuestSchema's defaults, so an update never fills in a value.
export const updateGuestSchema = guestSchema.omit({
  id: true,
  invitationUuid: true,
})

export type GuestChanges = Partial<z.output<typeof updateGuestSchema>>
