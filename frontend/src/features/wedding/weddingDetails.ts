interface WeddingDetails {
  couple: { partnerOne: string; partnerTwo: string }
  when: { startsAt: string; timeZone: string } | null
  venue: { city: string; mapUrl: string | null; name: string } | null
}

export const weddingDetails: WeddingDetails = {
  couple: { partnerOne: 'Liel Almog', partnerTwo: 'Nitana Goldstein' },

  when: {
    // 19:30 in Jerusalem, which is UTC+02:00 on this date.
    startsAt: '2025-03-09T19:30:00+02:00',
    timeZone: 'Asia/Jerusalem',
  },

  venue: {
    city: 'Gedera',
    mapUrl: 'https://maps.app.goo.gl/bC82AZ7RRK6WkaJ68',
    name: 'Tarosa',
  },
}
