import {
  createGuestSchema,
  createRsvpOptions,
} from '#/models/guest/create-guest.model'
import { formOptions } from '@tanstack/react-form'
import type { z } from 'zod'
import {
  guestFormDefaults,
  guestFormOptions,
  guestFormSchema,
} from '../guestForm'

const createGuestFormSchema = guestFormSchema.extend({
  rsvp: createGuestSchema.shape.rsvp,
})

const defaultValues: z.input<typeof createGuestFormSchema> = {
  ...guestFormDefaults,
  rsvp: createRsvpOptions.AwaitingReply,
}

export const createGuestFormOptions = formOptions({
  ...guestFormOptions,
  defaultValues,
  validators: { onDynamic: createGuestFormSchema },
})
