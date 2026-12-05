import { z } from 'zod'

function isTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone })
    return true
  } catch {
    return false
  }
}

function isLocale(locale: string) {
  try {
    Intl.getCanonicalLocales(locale)
    return true
  } catch {
    return false
  }
}

const text = z.string().trim().min(1)

// The shape of wedding.config.ts. Unknown keys, a bad date, time zone, locale
// or map link fail the dev server and the build, so typos never reach guests.
export const weddingConfigSchema = z.strictObject({
  couple: z.strictObject({ partnerOne: text, partnerTwo: text }),
  /** null shows the "to be announced" text. */
  when: z
    .object({
      /** ISO 8601 with an offset, e.g. 2027-06-10T19:00:00+03:00 */
      startsAt: z.iso.datetime({
        offset: true,
        error:
          'Use an ISO date with seconds and an offset, e.g. 2027-06-10T19:00:00+03:00',
      }),
      /** IANA time zone the date is shown in, e.g. Asia/Jerusalem */
      timeZone: text.refine(isTimeZone, 'Unknown IANA time zone'),
    })
    .nullable(),
  /** null shows the "to be announced" text. */
  venue: z
    .object({ name: text, city: text, mapUrl: z.httpUrl().nullable() })
    .nullable(),
  /** BCP 47 language tag used to format the date, e.g. en or he */
  locale: text.refine(isLocale, 'Unknown locale, use a tag like en or he'),
  text: z.strictObject({
    header: z.strictObject({ adminLink: text, skipLink: text }),
    hero: z.strictObject({ greeting: text, welcome: text }),
    details: z.strictObject({
      title: text,
      whenLabel: text,
      whereLabel: text,
      dateToBeAnnounced: text,
      venueToBeAnnounced: text,
      openInMaps: text,
    }),
    invitation: z.strictObject({ title: text, note: text }),
    closing: z.strictObject({ signOff: text }),
    login: z.strictObject({ title: text, backToSite: text }),
    admin: z.strictObject({
      siteName: text,
      viewSiteLink: text,
      navigationLabel: text,
    }),
  }),
})

export type WeddingConfig = z.infer<typeof weddingConfigSchema>
export type WeddingConfigInput = z.input<typeof weddingConfigSchema>
