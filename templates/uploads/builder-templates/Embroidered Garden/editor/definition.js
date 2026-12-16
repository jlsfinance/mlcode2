/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "embroidered-garden-duo",
  family: "keepsake",
  name: 'Embroidered Garden',
  maxPhotos: 1,
  linkedLayerWording: true,
  repeatEventCeremonies: true,
  eventCeremonies: {
    haldi: 'Haldi', mehendi: 'Mehendi', sangeet: 'Sangeet', wedding: 'Wedding', reception: 'Reception'
  },
  eventSections: { wedding: 'wedding', reception: 'reception' },
  schema: {
    couple: { bride: 80, groom: 80, brideFullName: 100, groomFullName: 100, date: 10, time: 5, timezone: 80, crestInitials: 12 },
    welcome: { title: 180, text: 2000 },
    blessings: { invocation: 240, text: 2000 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    venue: { name: 180, city: 180, address: 500, mapsLink: 2000 },
    wedding: { ceremony: 180, rituals: 180 },
    story: { show: true, heading: 180, text: 4000 },
    details: { attire: 2000, stay: 2000, contact: 500, gifts: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 12, fields: { id: 80, ceremony: 24, name: 180, date: 10, time: 5, venue: 180, address: 500,
      desc: 2000, dress: 500, mapsLink: 2000, durationMinutes: 4 } },
    timeline: { max: 5, fields: { time: 5, title: 180 } }
  },
  sections: [
    { id: 'opening', label: 'Embroidered curtain opening', target: 'intro' },
    { id: 'couple', label: 'First page and names', target: 'intro' },
    { id: 'welcome', label: 'Welcome swans', target: 'welcome-art' },
    { id: 'photos', label: 'Couple portrait', target: 'couple-photo', core: 'photos' },
    { id: 'date', label: 'Countdown', target: 'countdown' },
    { id: 'blessings', label: 'Wedding blessings', target: 'blessings' },
    { id: 'invite', label: 'Family invitation', target: 'welcome' },
    { id: 'events', label: 'Wedding festivities', target: 'festivities' },
    { id: 'wedding', label: 'Wedding ceremony', target: 'wedding-events' },
    { id: 'venue', label: 'Wedding location', target: 'wedding-events' },
    { id: 'dress', label: 'Dress code', target: 'dress-code' },
    { id: 'story', label: 'Our story', target: 'our-story' },
    { id: 'timeline', label: 'Wedding day programme', target: 'day-program' },
    { id: 'reception', label: 'Reception', target: 'reception' },
    { id: 'details', label: 'Stay and travel', target: 'hospitality' },
    { id: 'gifts', label: 'Gifts and blessings', target: 'gifts' },
    { id: 'rsvp', label: 'Guest replies', target: 'rsvp' },
    { id: 'closing', label: 'Closing note', target: 'invitation-footer' }
  ],
  authorDefaults: { welcome: { title: 'शुभ विवाह' }, blessings: { invocation: '॥ श्री गणेशाय नमः ॥' },
    story: { heading: 'Our Story' }, rsvp: { heading: 'Kindly RSVP' } },
  defaults: {
    couple: { bride: 'Siya', groom: 'Aarav', brideFullName: 'Siya Verma', groomFullName: 'Aarav Sharma',
      date: '2027-02-14', time: '18:00', timezone: 'Asia/Kolkata' },
    welcome: { title: 'शुभ विवाह', text: 'With love in our hearts and the blessings of our families, we invite you to celebrate the beginning of our forever.' },
    blessings: { invocation: '॥ श्री गणेशाय नमः ॥', text: 'May this new beginning be filled with love, joy and the blessings of those we hold dear.' },
    invite: { blessing: 'With the blessings of their families', text: 'request the honour of your presence at their wedding celebrations',
      brideFamily: 'Shaurya & Sanjay Verma', groomFamily: 'Sunita & Rajesh Sharma' },
    venue: { name: 'The Wedding Gardens', address: 'Jaipur, Rajasthan, India', city: 'Jaipur, Rajasthan' },
    wedding: { ceremony: 'Baraat · 6:00 PM  |  Varmala · 7:00 PM', rituals: 'Dinner · 8:00 PM  |  Pheras · 9:30 PM' },
    events: [
      { id: 'event-haldi', ceremony: 'haldi', name: 'Haldi', date: '2027-02-12', time: '10:30', venue: 'The Family Courtyard',
        desc: 'A little haldi, a lot of laughter and the start of our celebrations.', dress: 'Shades of yellow', durationMinutes: '120' },
      { id: 'event-mehendi', ceremony: 'mehendi', name: 'Mehendi', date: '2027-02-12', time: '16:00', venue: 'The Garden Pavilion',
        desc: 'Henna, music and happy conversations with the people we love.', dress: 'Vibrant festive colours', durationMinutes: '180' },
      { id: 'event-sangeet', ceremony: 'sangeet', name: 'Sangeet', date: '2027-02-13', time: '19:00', venue: 'The Celebration Lawn',
        desc: 'Bring your favourite moves for an evening of music, dance and family performances.', dress: 'Festive glamour', durationMinutes: '240' },
      { id: 'event-wedding', ceremony: 'wedding', name: 'Shaadi & Pheras', date: '2027-02-14', time: '18:00', venue: '',
        desc: 'Join our families for the Baraat, Varmala and sacred wedding pheras.', dress: 'Elegant traditional attire', durationMinutes: '420' },
      { id: 'event-reception', ceremony: 'reception', name: 'Reception', date: '2027-02-15', time: '19:00', venue: 'The Grand Ballroom',
        desc: 'An evening of warm wishes, dinner and dancing as we celebrate the newlyweds.', dress: 'Indian festive or evening formals', durationMinutes: '240' }
    ],
    story: { heading: 'Our Story', text: 'Two hearts, two families and a beautiful new beginning. From our first conversations to this day of celebration, every moment has brought us closer. We cannot wait to begin our next chapter surrounded by the people we love.' },
    timeline: [
      { time: '18:00', title: 'Baraat & welcome' }, { time: '19:00', title: 'Varmala' },
      { time: '20:00', title: 'Dinner & refreshments' }, { time: '21:30', title: 'Wedding pheras' },
      { time: '00:30', title: 'Bidaai · after midnight' }
    ],
    details: {
      attire: 'Yellow hues for Haldi, vibrant colours for Mehendi, festive glamour for Sangeet and elegant traditional attire for the wedding. Dress comfortably, bring your brightest smile and be ready to celebrate.',
      stay: 'Travelling to Jaipur? Our families will be happy to help with stay arrangements and local transport. Please share your plans in your RSVP so we can welcome you with ease.',
      gifts: 'Your presence and blessings are the most precious gifts we could receive. Come with your love, your warm wishes and a little room for one more celebration.'
    },
    rsvp: { heading: 'Kindly RSVP', subtext: 'Please confirm for the guests named on your invitation.', deadline: '2027-02-01' },
    closing: { line: 'With love, joy & your blessings.' }
  }
});
