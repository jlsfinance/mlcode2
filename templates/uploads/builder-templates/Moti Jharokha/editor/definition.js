/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "moti-jharokha",
  family: "keepsake",
  componentModule: true,
  ui: {"customWeddingFields":true},
  editorOrder: ['opening','transition','couple','invite','date','story','venue','events','dress','transport','stay','gift','rsvp','closing'],
  transitionHint: 'The wax seal releases the envelope, then the ribbon and pearly wrap reveal your names. Open the envelope in the preview to watch.',
  name: "Moti Jharokha",
  maxPhotos: 1,
  maxLogos: 6,
  coverNameAnchors: {
    "cover-first-name": { x: 50, y: 42 },
    "cover-separator": { x: 50, y: 48 },
    "cover-second-name": { x: 50, y: 54 }
  },
  nativeMusic: { src: "assets/santoor-bansuri.mp3", name: "Santoor and bansuri" },
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, crestInitials: 12 },
    invite: { blessing: 240, heading: 180, text: 2000, brideLabel: 100, brideFamily: 240, groomLabel: 100, groomFamily: 240 },
    date: { heading: 180, note: 500 },
    story: { heading: 180, text: 2000, ending: 500, initials: 12, instruction: 180, revealLabel: 80 },
    venue: { heading: 180, name: 180, city: 180, address: 500, note: 2000, illustrationCaption: 240, mapsLink: 2000, directionsLabel: 80 },
    copy: { eventsHeading: 180, eventsIntro: 1000, coverDateLabel: 100, coverVenueLabel: 180, coverCityLabel: 180 },
    dress: { heading: 180, subtitle: 240, text: 2000, initials: 12 },
    transport: { heading: 180, arrival: 1000, departures: 1000, mapsLink: 2000, linkLabel: 80 },
    stay: { heading: 180, intro: 1000 },
    gift: { heading: 180, intro: 1000, note: 2000, label: 80 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10, openLabel: 80, closeLabel: 80, submitLabel: 80 },
    buttonActions: { opening: true, portrait: true, gift: true, rsvp: true, directions: true, transport: true, music: true },
    closing: { line: 500, salutation: 100, signature: 180, initials: 12 }
  },
  lists: {
    events: { max: 12, fields: { id: 80, name: 180, date: 10, time: 80, desc: 2000, ceremony: 16 }, key: "event" },
    "stay.items": { max: 6, fields: { id: 80, name: 180, area: 180, address: 500, note: 1000, mapsLink: 2000, linkLabel: 80, linkAction: true }, key: "stay" }
  },
  sections: [
    { id: "opening", label: "Envelope and ribbon", target: "opening-stage", hint: "Set the wax-seal initials and open the envelope in preview." },
    { id: "couple", label: "First page", target: "invitation-copy", hint: "Set both names, the wedding date and the wording on your invitation card." },
    { id: "invite", label: "Your invitation", target: "wedding-invitation", hint: "Write your invitation and add any family names you want guests to see." },
    { id: "date", label: "Countdown", target: "countdown", hint: "The timer uses the ceremony time and time zone." },
    { id: "story", label: "Portrait reveal", target: "our-story", core: "photos", hint: "Add one photograph for guests to uncover." },
    { id: "venue", label: "Venue and directions", target: "venue", hint: "Give guests the venue address and a directions link." },
    { id: "events", label: "Celebrations", target: "celebrations", hint: "Add and reorder the celebrations guests should see." },
    { id: "dress", label: "Dress code", target: "dress-code", hint: "Share attire guidance and personalize the pearl seal." },
    { id: "transport", label: "Transportation", target: "transportation", hint: "Give guests arrival instructions and an optional link." },
    { id: "stay", label: "Where to stay", target: "where-to-stay", hint: "Add and reorder recommended stays." },
    { id: "gift", label: "Wedding gift", target: "wedding-gift", hint: "Add your gift note and the button guests use to read it." },
    { id: "rsvp", label: "Guest replies", target: "rsvp", hint: "Set the reply deadline and the wording on your RSVP envelope." },
    { id: "closing", label: "Closing note", target: "closing", hint: "Write your sign-off, or use both names from the first page." }
  ],
  authorDefaults: {
    invite: { blessing: "Together with\ntheir families", heading: "Your invitation", brideLabel: "Daughter of", groomLabel: "Son of" },
    date: { heading: "Countdown" },
    story: { heading: "Our portrait", instruction: "Scratch the oval", revealLabel: "Reveal the portrait" },
    venue: { heading: "Location", directionsLabel: "Get directions" },
    copy: { eventsHeading: "The\nDay" },
    dress: { heading: "Dress Code" },
    transport: { heading: "Transportation", linkLabel: "View route" },
    stay: { heading: "Where to Stay" },
    gift: { heading: "Wedding\nGift", label: "Gift Note" },
    rsvp: { heading: "RSVP", openLabel: "Open RSVP", closeLabel: "Close RSVP", submitLabel: "Send RSVP" },
    closing: { salutation: "With love," }
  },
  defaults: {
    couple: { bride: "Aarohi", groom: "Vihaan", date: "2027-02-20", time: "11:30", timezone: "Asia/Kolkata" },
    invite: {
      text: "With the blessings of our families, we invite you to join us as we celebrate our wedding.",
      brideFamily: "Mr. Dev Malhotra & Mrs. Naina Malhotra",
      groomFamily: "Mr. Vikram Mehta & Mrs. Leela Mehta"
    },
    date: { note: "See you in Jaipur!" },
    story: { heading: "A portrait of us", text: "A little keepsake from our time together.", ending: "" },
    venue: {
      name: "Rambagh Palace", city: "Jaipur, India", address: "Bhawani Singh Road, Jaipur 302005",
      note: "Please arrive 15 minutes before the wedding ceremony.",
      mapsLink: "https://www.google.com/maps/search/?api=1&query=Rambagh+Palace+Bhawani+Singh+Road+Jaipur"
    },
    copy: { eventsIntro: "Two days of ceremonies, music and time with the people we love." },
    events: [
      { id: "event-1", name: "Haldi", date: "2027-02-19", time: "11:00 am", desc: "Join us for haldi and marigolds in the palace courtyard.", ceremony: "haldi" },
      { id: "event-2", name: "Mehendi & Sangeet", date: "2027-02-19", time: "5:00 pm", desc: "Mehendi on the terrace, followed by dinner and dancing.", ceremony: "mehendi" },
      { id: "event-3", name: "Wedding Ceremony", date: "2027-02-20", time: "11:30 am", desc: "Join us at the mandap for the pheras. Lunch follows.", ceremony: "pheras" },
      { id: "event-4", name: "Reception", date: "2027-02-20", time: "7:00 pm", desc: "Dinner, toasts and music in the reception hall.", ceremony: "reception" }
    ],
    dress: {
      subtitle: "Indian festive attire",
      text: "Choose yellow or ivory for Haldi, jewel tones for Sangeet, and pastels for the pheras. Sarees, lehengas, kurtas and sherwanis are welcome. For the reception, wear festive evening attire."
    },
    transport: {
      arrival: "Arriving by air? Fly into Jaipur International Airport (JAI). If you’re travelling by train, alight at Jaipur Junction.",
      departures: "Take a taxi to the Rambagh Palace entrance on Bhawani Singh Road. Allow extra travel time if you’re coming from across Jaipur.",
      mapsLink: "https://www.google.com/maps/search/?api=1&query=Jaipur+International+Airport", linkLabel: "View Airport"
    },
    stay: {
      intro: "Two places to stay in Jaipur for the wedding celebrations.",
      items: [
        {
          id: "stay-1", name: "Rambagh Palace", area: "At the wedding venue", address: "Bhawani Singh Road, Jaipur",
          note: "Arrive on 19 February if you’d like to join us for the Haldi in the palace courtyard.",
          mapsLink: "https://www.tajhotels.com/en-in/hotels/rambagh-palace-jaipur", linkLabel: "View Hotel"
        },
        {
          id: "stay-2", name: "Jai Mahal Palace", area: "In Civil Lines", address: "Jacob Road, Jaipur",
          note: "If you’re staying here, plan a taxi to Rambagh Palace for the celebrations.",
          mapsLink: "https://www.tajhotels.com/en-in/hotels/jai-mahal-palace-jaipur", linkLabel: "View Hotel"
        }
      ]
    },
    gift: {
      intro: "Celebrating with you and receiving your blessings is a gift in itself.",
      note: "If you’d like to bring something, we would love a handwritten note. You can leave it at the reception for us to read after the wedding."
    },
    rsvp: { subtext: "We’re looking forward to celebrating with you.", deadline: "2027-01-30" },
    closing: { line: "We can’t wait to celebrate in Jaipur." }
  }
});
