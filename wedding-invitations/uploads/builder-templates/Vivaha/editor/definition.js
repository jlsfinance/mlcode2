/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["hero","Welcome","visibility.hero"],
    ["laptop","How it began","visibility.laptop"],
    ["boy","Groom portrait","visibility.boy"],
    ["girl","Bride portrait","visibility.girl"],
    ["extraPortraits","Extra portrait scenes","visibility.extraPortraits"],
    ["countdown","Suspense countdown","visibility.countdown"],
    ["together","Together","visibility.together"],
    ["marquee","Marquee","visibility.marquee"],
    ["photoStrip","Photo strip","visibility.photoStrip"],
    ["scratch","Scratch the date","visibility.scratch"],
    ["events","Celebrations","visibility.events"],
    ["pause","Quiet pause","visibility.pause"],
    ["pullRope","Fireworks finale","visibility.pullRope"],
    ["closing","Closing and replies","visibility.closing"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  legacyBehavior: {"oldSeed":{"bride":"Aanya","groom":"Rohan","venue":"Udai Bagh, Udaipur","date":"2026-12-14"}},
  id: "vivaha",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "story.photoStrip.frames",
      "story.extraPortraits"
    ],
    "schema": {
      "couple": {
        "bride": "text",
        "groom": "text",
        "date": "text",
        "venue": "text",
        "hashtag": "text",
        "whatsapp": "text",
        "tagline": "text",
        "hashtagCustom": "boolean",
        "brideDevanagari": "text",
        "groomDevanagari": "text",
        "timeRaw": "text",
        "timeLabel": "text",
        "weekday": "text",
        "venueShort": "text",
        "city": "text",
        "country": "text",
        "locationLabel": "text",
        "cityTz": "text",
        "cityTzLabel": "text",
        "mapsLink": "text",
        "yearTag": "text",
        "eventDateRange": "text",
        "shortDate": "text",
        "rsvpDeadline": "text"
      },
      "hero": {
        "eyebrow": "text",
        "subtitle": "text",
        "scrollHint": "text"
      },
      "story": {
        "laptop": {
          "chapter": "text",
          "title": "text",
          "intro": "text",
          "codeFile": "text",
          "codeTime": "text",
          "codeSnippet": "text",
          "groomAge": "text",
          "groomRoleLabel": "text",
          "scrollLabel": "text"
        },
        "boy": {
          "chapterLabel": "text",
          "quote": "text",
          "indexLabel": "text"
        },
        "girl": {
          "chapterLabel": "text",
          "quote": "text",
          "indexLabel": "text"
        },
        "together": {
          "caption": "text",
          "subtext": "text"
        },
        "countdown": {
          "numerals": [
            "text"
          ],
          "finalText": "text"
        },
        "photos": {
          "groomLaptop": "text",
          "groomPortrait": "text",
          "bridePortrait": "text"
        },
        "extraPortraits": [
          {
            "id": "text",
            "chapterLabel": "text",
            "name": "text",
            "devanagari": "text",
            "quote": "text",
            "photo": "text",
            "side": "text"
          }
        ],
        "photoStrip": {
          "kicker": "text",
          "title": "text",
          "frames": [
            {
              "src": "text",
              "caption": "text",
              "alt": "text",
              "note": "text",
              "year": "text",
              "span": "text"
            }
          ]
        }
      },
      "events": [
        {
          "id": "text",
          "label": "text",
          "title": "text",
          "subtitle": "text",
          "date": "text",
          "venue": "text",
          "mapsLink": "text",
          "photos": [
            {
              "src": "text",
              "caption": "text",
              "alt": "text",
              "note": "text",
              "year": "text",
              "span": "text"
            }
          ]
        }
      ],
      "scratch": {
        "eyebrow": "text",
        "title": "text",
        "instruction": "text",
        "revealEyebrow": "text",
        "revealTime": "text",
        "revealVenue": "text",
        "afterLine": "text"
      },
      "pause": {
        "label": "text"
      },
      "pullRope": {
        "eyebrow": "text",
        "title": "text",
        "before": "text",
        "after": "text",
        "blessing": "text"
      },
      "closing": {
        "eyebrow": "text",
        "invite": "text",
        "countdownLabel": "text",
        "cta": "text",
        "ctaHref": "text",
        "whatsapp": "text",
        "blessingLine": "text"
      },
      "visibility": {
        "laptop": "boolean",
        "boy": "boolean",
        "girl": "boolean",
        "extraPortraits": "boolean",
        "countdown": "boolean",
        "together": "boolean",
        "marquee": "boolean",
        "photoStrip": "boolean",
        "scratch": "boolean",
        "events": "boolean",
        "pause": "boolean",
        "pullRope": "boolean",
        "closing": "boolean"
      },
      "marquee": [
        "text"
      ]
    },
    "eventPhotos": true,
    "nullableFields": [
      "marquee"
    ]
  },
  legacyOrder: ['essentials','story','photos','events','closing','visibility','music'],
  previewTabs: {
    essentials: "#top",
    story: "#story-start",
    photos: "#our-story",
    events: "#ceremonies",
    closing: "#rsvp",
    visibility: "#top",
  },
  legacyEssentialsLabel: 'Opening · First page',
  preserveLegacyScroll: true,
  presentationSections: { Story: 'laptop', Photographs: 'photoStrip' },
});
