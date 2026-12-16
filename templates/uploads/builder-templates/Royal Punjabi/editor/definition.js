/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "royal-punjabi",
  family: "keepsake",
  ui: {"punjabiCeremonyNames":true},
  name: "Royal Punjabi",
  linkedLayerWording: true,
  maxPhotos: 12,
  photoLabelLimit: 100,
  repeatEventCeremonies: true,
  eventCeremonies: { haldi: "Haldi", mehndi: "Mehndi", sangeet: "Sangeet", wedding: "Wedding", reception: "Reception" },
  eventTimeInput: true,
  eventPhotos: true,
  schema: {
    couple: { bride: 80, groom: 80, date: 10, time: 5, timezone: 80, hashtag: 100 },
    invite: { show: true, blessing: 240, text: 2000, brideFamily: 240, groomFamily: 240 },
    story: { show: true, heading: 180 },
    family: {},
    venue: { name: 180, address: 500, mapsLink: 2000 },
    rsvp: { show: true, heading: 180, subtext: 1000, deadline: 10 },
    contact: { groomName: 80, groomRole: 100, groomPhone: 40, brideName: 80, brideRole: 100, bridePhone: 40 },
    closing: { line: 500 }
  },
  lists: {
    events: { max: 12, fields: { id: 80, ceremony: 16, name: 180, punjabi: 100, date: 10, time: 5, venue: 180, address: 500, desc: 2000, dress: 500, mapsLink: 2000 }, key: "event" },
    "story.items": { max: 3, fields: { year: 80, title: 180, text: 2000 } },
    "family.groom": { max: 3, fields: { name: 80, role: 100, image: 2000 }, imageFields: ["image"] },
    "family.bride": { max: 3, fields: { name: 80, role: 100, image: 2000 }, imageFields: ["image"] },
    wishes: { max: 12, fields: { name: 80, role: 100, message: 600 } }
  },
  sections: [
    { id: "opening", label: "Palace gate", target: "gate", hint: "Edit the cover artwork and labels. Choose Opening preview to test the original gate sequence." },
    { id: "couple", label: "First page", target: "home", hint: "The couple’s names are shared throughout the invitation, while each occurrence keeps its own style." },
    { id: "invite", label: "Invitation card", target: "royal-card", hint: "Open the illustrated card using its golden cord." },
    { id: "blessing", label: "Blessing and countdown", target: "blessing", hint: "The countdown uses the wedding date, time and zone." },
    { id: "date", label: "Save the date", target: "date", hint: "Guests can scratch the card or use the reveal button." },
    { id: "portraits", label: "Couple portraits", target: "couple", hint: "Use Layers to replace and position each portrait and frame." },
    { id: "story", label: "Love story", target: "story", hint: "Share up to three moments from your story." },
    { id: "family", label: "Our family", target: "family", hint: "Add up to three relatives on each side." },
    { id: "events", label: "Festivities", target: "festivities", hint: "Each celebration has its own artwork, details, and calendar action." },
    { id: "photos", label: "Gallery", target: "gallery", core: "photos", hint: "Add up to twelve photographs. Guests can tap a photograph to open the gallery." },
    { id: "venue", label: "Venues and directions", target: "venues", hint: "Other venue cards use the locations entered in Festivities." },
    { id: "rsvp", label: "Guest replies", target: "rsvp", hint: "Replies and private blessings appear in your dashboard after publishing." },
    { id: "wishes", label: "Wishes wall", target: "wishes", hint: "Add messages you want everyone with the invitation link to see." },
    { id: "contact", label: "Family contacts", target: "contact", hint: "Add phone numbers including country code to enable call and WhatsApp links." },
    { id: "closing", label: "Closing note", target: "closing", hint: "Edit the closing note and style each couple name in Layers." }
  ],
  authorDefaults: {
    invite: { blessing: "Together with their families" },
    story: { heading: "Our Love Story" },
    rsvp: { heading: "Will you join us?" },
    closing: { line: "Made with ♥ by our families" }
  },
  defaults: {
    couple: { groom: "Rahul Verma", bride: "Priya Sharma", date: "2026-12-30", time: "19:00", timezone: "Asia/Kolkata", hashtag: "#RahulWedsPriya" },
    invite: {
      text: "request the honour of your presence to celebrate the union of two souls and the joining of two families.",
      groomFamily: "Son of Suresh Verma & Anita Verma", brideFamily: "Daughter of Rakesh Sharma & Sunita Sharma"
    },
    story: { items: [
      { year: "March 2019", title: "We First Met", text: "A mutual friend’s birthday party in Delhi — Rahul spilled chai on Priya’s dupatta." },
      { year: "June 2021", title: "First Trip Together", text: "A weekend in Manali that turned into a week — neither of us wanted to come back." },
      { year: "December 2025", title: "The Proposal", text: "On a rooftop in Udaipur, under fairy lights, with both families secretly watching." }
    ] },
    family: {
      groom: [{ name: "Suresh Verma", role: "Father of the Groom" }, { name: "Anita Verma", role: "Mother of the Groom" }, { name: "Rohan Verma", role: "Brother of the Groom" }],
      bride: [{ name: "Rakesh Sharma", role: "Father of the Bride" }, { name: "Sunita Sharma", role: "Mother of the Bride" }, { name: "Nisha Sharma", role: "Sister of the Bride" }]
    },
    events: [
      { id: "haldi", ceremony: "haldi", name: "Haldi", punjabi: "ਹਲਦੀ", date: "2026-12-27", time: "10:00", venue: "Sharma Residence", address: "B-12, Green Park, New Delhi", desc: "Family only", dress: "Yellow" },
      { id: "mehndi", ceremony: "mehndi", name: "Mehndi", punjabi: "ਮਹਿੰਦੀ", date: "2026-12-28", time: "16:00", venue: "The Grand Lawns", address: "Sector 44, Gurugram", dress: "Green & Gold" },
      { id: "sangeet", ceremony: "sangeet", name: "Sangeet", punjabi: "ਸੰਗੀਤ", date: "2026-12-29", time: "19:00", venue: "The Grand Lawns", address: "Sector 44, Gurugram", dress: "Festive Indo-Western" },
      { id: "wedding", ceremony: "wedding", name: "Wedding", punjabi: "ਵਿਆਹ", date: "2026-12-30", time: "19:00", venue: "Shubh Vivah Banquet Hall", address: "MG Road, Gurugram", dress: "Traditional Formal" },
      { id: "reception", ceremony: "reception", name: "Reception", punjabi: "ਰਿਸੈਪਸ਼ਨ", date: "2026-12-31", time: "20:00", venue: "Shubh Vivah Banquet Hall", address: "MG Road, Gurugram", dress: "Formal" }
    ],
    venue: { name: "Shubh Vivah Banquet Hall", address: "MG Road, Gurugram" },
    photos: [
      { src: "assets/gallery-couple-v2.webp", label: "THE COUPLE", caption: "Together, a beautiful beginning" },
      { src: "assets/courtyard-v2.webp", label: "SACRED MOMENTS", caption: "The sacred Anand Karaj" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "Crimson roses & shagun" },
      { src: "assets/haldi.webp", label: "CELEBRATIONS", caption: "A little sunshine and haldi" },
      { src: "assets/gallery-scenes-v3.webp", label: "CELEBRATIONS", caption: "A night alive with Jaago" },
      { src: "assets/gallery-scenes-v3.webp", label: "CELEBRATIONS", caption: "Songs, colour & phulkari" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "A jharokha dressed in roses" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "The palace by the lake" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "The sehra-bandi tradition" },
      { src: "assets/gallery-scenes-v3.webp", label: "CELEBRATIONS", caption: "One more dance together" },
      { src: "assets/gallery-scenes-v3.webp", label: "SACRED MOMENTS", caption: "A peaceful beginning in prayer" },
      { src: "assets/gallery-scenes-v3.webp", label: "WEDDING DETAILS", caption: "A grand celebration of love" }
    ],
    wishes: [
      { name: "Anjali Mehta", role: "Priya's college friend", message: "So happy for you both! Wishing you a lifetime of love and laughter." },
      { name: "Vikram Singh", role: "Rahul's cousin", message: "Finally! Can't wait to dance at your sangeet, bhai." },
      { name: "The Kapoor Family", role: "Family friends", message: "May your journey together be as beautiful as your love story." }
    ],
    contact: { groomName: "Rohan Verma", groomRole: "Groom's Brother", brideName: "Nisha Sharma", brideRole: "Bride's Sister" }
  }
});
