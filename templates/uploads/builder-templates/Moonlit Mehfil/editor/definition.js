/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening film"],
    ["hero","Welcome"],
    ["story","Our story","visibility.story"],
    ["countdown","Countdown"],
    ["invitation","Invitation ritual"],
    ["events","Celebrations","visibility.events"],
    ["couple","Our moments","visibility.couple"],
    ["gallery","Photographs","visibility.gallery"],
    ["rsvp","Guest replies","visibility.rsvp"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  legacyBehavior: {"oldSeed":{"bride":"Aanya","groom":"Rohan","venue":"Udai Bagh, Udaipur","date":"2026-12-14"}},
  id: "moonlit-mehfil",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "gallery.photos",
      "coupleSection.moments"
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
        "hashtagCustom": "boolean"
      },
      "story": [
        {
          "kicker": "text",
          "title": "text",
          "copy": "text",
          "mood": "text",
          "image": "text"
        }
      ],
      "events": [
        {
          "id": "text",
          "name": "text",
          "date": "text",
          "time": "text",
          "venue": "text",
          "desc": "text",
          "dress": "text",
          "mapsLink": "text",
          "icon": "text",
          "image": "text"
        }
      ],
      "gallery": {
        "photos": [
          "text"
        ]
      },
      "rsvp": {
        "show": "boolean",
        "mode": "text",
        "heading": "text",
        "subtext": "text",
        "btnText": "text",
        "whatsapp": "text",
        "form_url": "text"
      },
      "visibility": {},
      "coupleSection": {
        "show": "boolean",
        "lede": "text",
        "quote": "text",
        "cite": "text",
        "moments": [
          {
            "num": "text",
            "title": "text",
            "when": "text",
            "date": "text",
            "image": "text"
          }
        ]
      }
    }
  },
  legacyOrder: ['opening','transition','essentials','story','events','couple','gallery','rsvp','sections','music'],
  legacyTargets: {essentials:'.hero-cinema',story:'#story',couple:'#couple'},
  previewTabs: {
    essentials: "#story",
    story: "#tunnel",
    events: "#events",
    couple: "#couple",
    gallery: "#gallery",
    rsvp: "#rsvp",
    music: "#story",
  },
});
