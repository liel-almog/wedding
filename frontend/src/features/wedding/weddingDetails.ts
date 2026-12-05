interface WeddingDetails {
  couple: { partnerOne: string; partnerTwo: string }
  when: { startsAt: string; timeZone: string } | null
  venue: { city: string; mapUrl: string | null; name: string } | null
}

export const weddingDetails: WeddingDetails = {
  couple: { partnerOne: 'Liel Almog', partnerTwo: 'Nitana Goldstein' },

  when: null,

  venue: {
    city: 'Gedera',
    mapUrl: 'https://maps.app.goo.gl/bC82AZ7RRK6WkaJ68',
    name: 'Tarosa',
  },
}
