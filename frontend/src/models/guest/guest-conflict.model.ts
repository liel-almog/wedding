import { z } from 'zod'

export const guestConflictCodes = {
  Revision: 'revision_conflict',
  PhoneNumber: 'phone_already_exists',
} as const

export const guestConflictSchema = z.object({
  code: z.enum(guestConflictCodes),
})
