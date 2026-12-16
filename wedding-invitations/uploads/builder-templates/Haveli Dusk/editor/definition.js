/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["hero","Welcome"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"]
  ],
  legacyChapterTargets: {"opening":"#intro","hero":"#hero","invitation":"#invite","events":"#events","story":"#story","gallery":"#gallery","rsvp":"#rsvp","closing":"#closing"},
  id: "haveli-dusk",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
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
      "invite": {},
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
        "show": "boolean",
        "layout": "text",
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
      "closing": {
        "show": "boolean",
        "line": "text"
      },
      "story": {
        "show": "boolean",
        "text": "text",
        "tags": [
          "text"
        ]
      }
    }
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','rsvp','sections','music'],
  legacyTargets: {essentials:'#hero',invitation:'#invite'},
});
