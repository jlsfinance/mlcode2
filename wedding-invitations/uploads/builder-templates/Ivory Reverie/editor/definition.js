/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  family: "keepsake",
  ui: {
    "invitationLinkText": true,
    "storyLocket": true,
    "coverTip": "Set the initials on your medallion and preview the lace reveal."
  },
  editorOrder: ['opening', 'transition', 'couple', 'invite', 'date', 'venue', 'events', 'details', 'story', 'photos', 'rsvp', 'closing'],
  previewTargets: ['invitation', 'our-invitation', 'the-date', 'the-place', 'celebrations', 'our-story', 'guest-folio', 'rsvp', 'rsvp'],
  transitionHint: 'The lace opening reveals the invitation beneath. Tap the seal in the preview to watch the transition.',
  blankInvitationLabel: 'Our wedding invitation',
  "id": "ivory-reverie",
  "name": "Ivory Reverie",
  "defaults": {
    "couple": {
      "bride": "Aanya",
      "groom": "Rohan",
      "date": "2027-02-20",
      "time": "18:00",
      "timezone": "+05:30",
      "hashtag": "#AanyaAndRohan"
    },
    "invite": {
      "show": true,
      "blessing": "Together with our families,",
      "text": "we invite you to share in the joy of our wedding. A day of love, a lifetime of little things, and our favourite people beside us.",
      "brideFamily": "The Malhotra family",
      "groomFamily": "The Mehta family"
    },
    "events": [
      {
        "name": "Mehendi & Music",
        "date": "2027-02-19",
        "time": "4:00 PM",
        "venue": "The Garden Courtyard",
        "desc": "Henna-stained hands, familiar songs, and an afternoon that turns into an evening.",
        "dress": "Garden hues & a little joy",
        "id": "event-1"
      },
      {
        "name": "Wedding Ceremony",
        "date": "2027-02-20",
        "time": "6:00 PM",
        "venue": "The Palace Gardens",
        "desc": "As the sun softens over Jaipur, join us for the vows that begin our forever.",
        "dress": "Indian festive · warm ivory & jewel tones",
        "id": "event-2"
      },
      {
        "name": "Dinner & Dancing",
        "date": "2027-02-20",
        "time": "8:30 PM",
        "venue": "The Grand Ballroom",
        "desc": "Raise a glass, find an old friend, and stay for one more song.",
        "dress": "Bring your dancing shoes",
        "id": "event-3"
      }
    ],
    "venue": {
      "name": "Rambagh Palace",
      "city": "Jaipur, Rajasthan",
      "address": "Bhawani Singh Road, Jaipur, Rajasthan 302005",
      "note": "A little royal, a little romantic. The Pink City is where our next chapter begins.",
      "mapsLink": "https://www.google.com/maps/search/?api=1&query=Rambagh+Palace+Jaipur",
      "illustrationCaption": "Demo venue · Jaipur-inspired illustration"
    },
    "story": {
      "show": true,
      "heading": "Our story",
      "text": "A shared coffee. A walk that took the long way home. The quiet certainty of finding your person in the middle of an ordinary day.",
      "ending": "And now, this beautiful beginning.",
      "items": []
    },
    "details": {
      "attire": "Indian festive wear. Check each celebration’s dress note above, and choose colours you love.",
      "arrival": "Please arrive 30 minutes before the ceremony.",
      "stay": "Staying in Jaipur? Contact the hosts for recommended hotels and accommodation details.",
      "gifts": ""
    },
    "rsvp": {
      "show": true,
      "heading": "RSVP",
      "subtext": "We have saved a place for you in our celebration.",
      "deadline": "2027-02-01"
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
