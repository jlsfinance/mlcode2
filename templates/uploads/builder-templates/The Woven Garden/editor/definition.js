/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "woven-garden",
  family: "keepsake",
  ui: {
    "coverTip": "Preview the book opening that leads into your invitation."
  },
  editorOrder: ['opening','transition','couple','invite','date','venue','events','timeline','story','photos','details','brunch','rsvp','closing'],
  transitionHint: 'The cover opens into the garden invitation. Open the cover in the preview to watch the transition.',
  previewTargets: ['opening', 'welcome', 'countdown', 'celebration', 'celebration', 'our-story', 'guest-guide', 'rsvp', 'rsvp'],
  includeProgramme: true,
  "name": "The Woven Garden",
  "defaults": {
    "couple": {
      "bride": "Aanya",
      "groom": "Arjun",
      "date": "2027-03-13",
      "time": "16:00",
      "timezone": "Asia/Kolkata",
      "hashtag": ""
    },
    "invite": {
      "show": true,
      "blessing": "Together with our families",
      "text": "Together with our families, we invite you to a day filled with love, laughter and new beginnings.",
      "brideFamily": "",
      "groomFamily": ""
    },
    "venue": {
      "name": "The Rosewater Conservatory",
      "city": "Udaipur",
      "address": "The garden estate, Udaipur, Rajasthan",
      "note": "",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan",
      "illustrationCaption": "Original garden illustration"
    },
    "events": [
      {
        "name": "Wedding ceremony",
        "date": "2027-03-13",
        "time": "4:00 pm",
        "venue": "The fountain garden",
        "desc": "",
        "dress": "",
        "mapsLink": "",
        "id": "event-1"
      },
      {
        "name": "Dinner & celebration",
        "date": "2027-03-13",
        "time": "7:00 pm",
        "venue": "The glasshouse",
        "desc": "",
        "dress": "",
        "mapsLink": "",
        "id": "event-2"
      }
    ],
    "story": {
      "show": true,
      "heading": "Our story.",
      "text": "In a thousand little moments, we found a home in each other. We cannot wait to begin this next chapter with you.",
      "ending": "",
      "items": []
    },
    "details": {
      "attire": "Indian festive wear, in colours you love.",
      "arrival": "Arrive 30 minutes before the ceremony.",
      "stay": "Ask our families about nearby stays.",
      "gifts": "Your love and blessings are our favourite gift."
    },
    "rsvp": {
      "show": true,
      "heading": "Kindly reply.",
      "subtext": "We would love to celebrate with you.",
      "deadline": "2027-02-13"
    },
    "closing": {
      "line": "With love, from both our families,"
    },
    "timeline": [
      {
        "time": "3:30 pm",
        "title": "A warm welcome",
        "note": "Settle in and meet the family."
      },
      {
        "time": "4:00 pm",
        "title": "Wedding ceremony",
        "note": "Our new beginning."
      },
      {
        "time": "5:00 pm",
        "title": "Family photographs",
        "note": "A few memories to keep."
      },
      {
        "time": "7:00 pm",
        "title": "Dinner together",
        "note": "Good food and happy company."
      },
      {
        "time": "8:30 pm",
        "title": "Music & celebration",
        "note": "Stay a little longer."
      }
    ],
    "brunch": {
      "show": true,
      "date": "2027-03-14",
      "time": "10:00",
      "place": "The Rosewater Terrace",
      "address": "The garden estate, Udaipur",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan"
    }
  }
});
