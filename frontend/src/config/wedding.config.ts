import { z } from 'zod'
import { weddingConfigSchema } from './weddingConfigSchema'
import type { WeddingConfigInput } from './weddingConfigSchema'

// Every value and piece of text on the site. Change it here, then rebuild.
// weddingConfigSchema.ts documents each field. vite.config.ts imports this
// file, so a mistake stops `npm run dev` and `npm run build` with a message.
const input = {
  // TODO(owner): your names.
  couple: { partnerOne: 'Liel Almog', partnerTwo: 'Nitana Goldstein' },

  // TODO(owner): e.g. { startsAt: '2027-06-10T19:00:00+03:00', timeZone: 'Asia/Jerusalem' }
  when: null,

  // TODO(owner): e.g. { name: 'The Garden', city: 'Tel Aviv', mapUrl: 'https://maps.app.goo.gl/…' }
  venue: {
    city: 'Gedera',
    mapUrl: 'https://maps.app.goo.gl/bC82AZ7RRK6WkaJ68',
    name: 'Tarosa',
  },

  locale: 'en',

  text: {
    header: { adminLink: 'Admin', skipLink: 'Skip to content' },
    hero: {
      greeting: 'Together with our families',
      welcome:
        'We’re so happy you’re here, and we can’t wait to celebrate with you.',
    },
    details: {
      title: 'When & where',
      whenLabel: 'When',
      whereLabel: 'Where',
      dateToBeAnnounced: 'Date to be announced',
      venueToBeAnnounced: 'Venue to be announced',
      openInMaps: 'Open in maps',
    },
    invitation: {
      title: 'Your invitation',
      // TODO(owner): update once personal invitation links are sent.
      note: 'Your personal invitation link is on its way. Open it to see your invitation and let us know if you can come.',
    },
    closing: { signOff: 'With love,' },
    login: {
      title: 'Sign in to the wedding register',
      backToSite: 'Back to the wedding site',
    },
    admin: {
      siteName: 'Wedding Register',
      viewSiteLink: 'View site',
      navigationLabel: 'Admin navigation',
    },
  },
} satisfies WeddingConfigInput

const result = weddingConfigSchema.safeParse(input)

if (!result.success) {
  throw new Error(
    `Invalid src/config/wedding.config.ts:\n${z.prettifyError(result.error)}`,
  )
}

export const weddingConfig = result.data
