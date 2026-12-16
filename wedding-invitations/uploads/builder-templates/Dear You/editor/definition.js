/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  legacyChapters: [
    ["opening","Curtain opening"],
    ["cover","Cover"],
    ["unfold","Opening letter"],
    ["album","Photograph ladder"],
    ["stats","Time together"],
    ["polaroids","Memory cards"],
    ["tear","The apology"],
    ["reconcile","Reconciliation"],
    ["scratch","Scratch message"],
    ["doors","Closing and contact"]
  ],
  legacyChapterTargets: {"opening":"#entryGate","cover":"[data-scene=\"cover\"]","unfold":"[data-scene=\"unfold\"]","album":"[data-scene=\"album\"]","stats":"[data-scene=\"stats\"]","polaroids":"[data-scene=\"polaroids\"]","tear":"[data-scene=\"tear\"]","reconcile":"[data-scene=\"reconcile\"]","scratch":"[data-scene=\"scratch\"]","doors":"[data-scene=\"doors\"]"},
  id: "dear-you",
  family: "legacy",
  componentModule: true,
  legacyValidation: {
    "photoCollections": [
      "memories",
      "polaroids"
    ],
    "schema": {
      "from": "text",
      "to": "text",
      "stats": {},
      "letter": {
        "opening": "text",
        "tearLine": "text",
        "reconcile": [
          "text"
        ],
        "closing": "text",
        "signoff": "text",
        "ps": "text"
      },
      "memories": [
        {
          "src": "text",
          "caption": "text",
          "alt": "text",
          "note": "text",
          "year": "text",
          "span": "text"
        }
      ],
      "polaroids": [
        {
          "title": "text",
          "front": "text",
          "back": "text",
          "src": "text"
        }
      ],
      "scratch": {},
      "contact": {
        "whatsapp": "text",
        "phone": "text",
        "location": "text"
      }
    }
  },
  legacyOrder: ['opening','transition','essentials','letter','memories','polaroids','scratch','doors','sections','music'],
  legacyTargets: {essentials:'[data-scene="cover"]',letter:'[data-scene="unfold"]',memories:'[data-scene="album"]',polaroids:'[data-scene="polaroids"]',scratch:'[data-scene="scratch"]',doors:'[data-scene="doors"]'},
});
