import { z } from 'zod'

const guestConflictCodeSchema = z.enum({
  Revision: 'revision_conflict',
  PhoneNumber: 'phone_already_exists',
})

export const guestConflictCodes = guestConflictCodeSchema.enum

export const guestConflictSchema = z.object({
  code: guestConflictCodeSchema,
})
