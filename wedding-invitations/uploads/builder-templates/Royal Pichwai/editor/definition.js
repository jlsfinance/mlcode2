/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Opening keepsake"],
    ["invitation","Formal invitation","invite.show"],
    ["events","Celebrations"],
    ["story","Our story","story.show"],
    ["gallery","Photographs","gallery.show"],
    ["info","Things to know"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"]
  ],
  legacyChapterTargets: {"opening":"#intro","invitation":"#invite","events":"#events","story":"#couple","gallery":"#gallery","info":"#things","rsvp":"#rsvp","closing":"#closing"},
  legacyBehavior: {"autoGalleryLayout":true,"homeLink":"menuHome","menu":"floatingMenu","defaultMusic":"/wedding-invitations/uploads/builder-templates/Royal%20Pichwai/assets/song/romantic-lofi-vibedepot.mp3","skipPreview":{"scene":"intro","complete":"is-complete","trigger":"skipIntro"},"oldSeed":{"bride":"Aanya","groom":"Rohan","venue":"Udai Bagh, Udaipur"}},
  id: "royal-pichwai",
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
        "storyMode": "text",
        "storyText": "text",
        "tags": [
          "text"
        ]
      },
      "thingsToKnow": [
        {
          "id": "text",
          "label": "text",
          "value": "text",
          "linkUrl": "text",
          "linkLabel": "text"
        }
      ]
    }
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','info','rsvp','sections','music'],
  legacyTargets: {essentials:'#invite',invitation:'#invite',story:'#couple',info:'#things'},
  previewTabs: {
    essentials: "#intro",
    invitation: "#invite",
    events: "#events",
    story: "#couple",
    gallery: "#gallery",
    info: "#things",
    rsvp: "#rsvp",
    music: "#intro",
  },
  presentationSections: { 'Guest details': 'info' },
});
