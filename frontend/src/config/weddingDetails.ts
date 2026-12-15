interface WeddingDetails {
  couple: { groom: string; bride: string }
  when: { startsAt: string; timeZone: string }
  venue: { city: string; mapUrl: string; name: string }
}

export const weddingDetails: WeddingDetails = {
  couple: { groom: 'Liel Almog', bride: 'Nitzana Goldstein' },

  when: {
    // 19:30 in Jerusalem, which is UTC+02:00 on this date.
    startsAt: '2027-03-09T19:30:00+02:00',
    timeZone: 'Asia/Jerusalem',
  },

  venue: {
    city: 'Gedera',
    mapUrl: 'https://maps.app.goo.gl/bC82AZ7RRK6WkaJ68',
    name: 'Tarosa',
  },
}
