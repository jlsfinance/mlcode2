/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  family: "keepsake",
  ui: {
    "groupCelebrationLocation": true,
    "coverTip": "Preview how the embroidered lilac panels open."
  },
  editorOrder: ['opening', 'transition', 'couple', 'invite', 'date', 'events', 'venue', 'story', 'photos', 'details', 'rsvp', 'closing'],
  previewTargets: ['invitation', 'welcome', 'save-our-date', 'venue', 'celebrations', 'story', 'guest-notes', 'rsvp', 'rsvp'],
  transitionHint: 'The two floral panels open into the invitation. Tap the seal in the preview to watch the transition.',
  closingTarget: 'rsvp',
  "eventPhotos": true,
  "eventAddress": true,
  // This saved ceremony contained its updated address in the details field.
  legacyEventLocation: {
    id: 'event-00688558-50f2-4ac2-b9d7-c7dd2484c16c',
    previousVenue: 'Daksh The Fateh Retreat-Udaipur',
    venue: 'Gurudwara Singh Sabha',
    address: 'Shastri circle, Udaipur, Rajasthan 313001'
  },
  "id": "lilac-vows",
  "name": "Lilac Vows",
  "defaults": {
    "couple": {
      "bride": "Shaurya",
      "groom": "Kabir",
      "date": "2027-03-13",
      "time": "17:00",
      "timezone": "Asia/Kolkata",
      "hashtag": ""
    },
    "invite": {
      "show": true,
      "blessing": "The Sharma & Mehta families",
      "text": "With full hearts and our favourite people, we are beginning a beautiful new chapter. It would mean the world to have you there.",
      "brideFamily": "",
      "groomFamily": ""
    },
    "venue": {
      "name": "The Lilac Courtyard",
      "city": "Udaipur",
      "address": "Lake Pichola, Udaipur, Rajasthan",
      "note": "",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Lake+Pichola+Udaipur",
      "illustrationCaption": "Original garden illustration"
    },
    "events": [
      {
        "name": "Sangeet",
        "date": "2027-03-12",
        "time": "7:00 pm",
        "venue": "The garden pavilion",
        "desc": "Music, a little mischief, and a dance floor waiting for you.",
        "dress": "Dress in your happiest colours",
        "mapsLink": "",
        "id": "event-1"
      },
      {
        "name": "The wedding",
        "date": "2027-03-13",
        "time": "5:00 pm",
        "venue": "The lakeside courtyard",
        "desc": "As the light turns golden, join us for the beginning of forever.",
        "dress": "Indian festive · soft pastels welcome",
        "mapsLink": "",
        "id": "event-2"
      },
      {
        "name": "Dinner & dancing",
        "date": "2027-03-13",
        "time": "8:00 pm",
        "venue": "The candlelit garden",
        "desc": "Stay a little longer. There are stories, dinner and so much to celebrate.",
        "dress": "Come ready to celebrate",
        "mapsLink": "",
        "id": "event-3"
      }
    ],
    "story": {
      "show": true,
      "heading": "Our story",
      "text": "",
      "ending": "",
      "items": [
        {
          "year": "2022",
          "title": "An ordinary hello.",
          "text": "A shared table. A conversation that neither of us wanted to end."
        },
        {
          "year": "2024",
          "title": "A thousand little things.",
          "text": "Sunday walks, stolen fries, and finding a home in each other."
        },
        {
          "year": "2027",
          "title": "And now, always.",
          "text": "One question. One very happy yes. And a day to share with you."
        }
      ]
    },
    "details": {
      "attire": "Indian festive wear. Soft pastels are welcome; check each celebration’s dress note.",
      "arrival": "Please arrive 30 minutes before the ceremony. Use the directions above to plan your journey.",
      "stay": "Staying in Udaipur? Contact the hosts for accommodation recommendations.",
      "gifts": "Your presence is our favourite gift. We are simply happy to share this day with you."
    },
    "rsvp": {
      "show": true,
      "heading": "Kindly reply.",
      "subtext": "We would love to celebrate with you.",
      "deadline": "2027-02-20"
    },
    "closing": {
      "line": "With all our love,"
    },
    "timeline": [],
    "brunch": {
      "show": false,
      "date": "",
      "time": "",
      "place": "",
      "address": "",
      "mapsLink": ""
    }
  }
});
