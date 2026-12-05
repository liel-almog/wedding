// Everything guests read on the public site lives here.
// Replace each TODO(owner) value before sharing the link.
export interface WeddingDetails {
  couple: { partnerOne: string; partnerTwo: string }
  greeting: string
  welcome: string
  /** ISO 8601 with an offset, plus the IANA zone to show it in. */
  when: { startsAt: string; timeZone: string } | null
  venue: { name: string; city: string; mapUrl: string | null } | null
  invitationNote: string
}

export const wedding: WeddingDetails = {
  couple: { partnerOne: 'Partner One', partnerTwo: 'Partner Two' }, // TODO(owner)
  greeting: 'Together with our families',
  welcome:
    'We’re so happy you’re here, and we can’t wait to celebrate with you.',
  // TODO(owner): e.g. { startsAt: '2027-06-10T19:00:00+03:00', timeZone: 'Asia/Jerusalem' }
  when: null,
  // TODO(owner): e.g. { name: 'The Garden', city: 'Tel Aviv', mapUrl: null }
  venue: null,
  // TODO(owner): update once personal invitation links are sent.
  invitationNote:
    'Your personal invitation link is on its way. Open it to see your invitation and let us know if you can come.',
}

// The content is static, so format the date once when the module loads.
export const weddingDateLabel = wedding.when
  ? new Intl.DateTimeFormat('en', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: wedding.when.timeZone,
    }).format(new Date(wedding.when.startsAt))
  : null
