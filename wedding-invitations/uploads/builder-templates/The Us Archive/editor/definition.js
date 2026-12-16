/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "the-us-archive",
  family: "apology",
  publicContracts: {"config/apology-archive-copy.js":"apology-archive-copy.js"},
  apologyDefaults: {
    "id": "the-us-archive",
    "name": "The Us Archive",
    "defaults": {
      "from": "Rohan",
      "to": "Aanya",
      "headline": "I still look at us\nwith so much love.",
      "message": "I hurt you, and I’m sorry. Tumhari feelings mere liye zaroori hain. I want to understand what this felt like for you, without rushing to defend myself.\n\nThese photographs remind me how much you mean to me. They don’t erase what hurt, and they don’t take the place of doing better.\n\nMujhe tumse pyaar hai. I want that love to feel like patience, kinder words, and care you can count on.",
      "promises": [
        "I’ll hear you out before I reply. What you feel matters to me, even when we see things differently.",
        "I’ll choose kinder words. If I need a pause, I’ll say so and come back ready to listen.",
        "I’ll show my love in the little things, consistently — in the way I speak to you, make time for you, and show up."
      ],
      "closing": "I still love you. Aur main humare liye behtar karna chahta hoon. I’d love to hear your voice, understand your side, and begin again with a conversation.",
      "photos": [
        {
          "src": "/wedding-invitations/uploads/apology-assets/archive/detail.webp",
          "caption": "An ordinary moment. My favourite person."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp",
          "caption": "A little moment I never stopped keeping."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp",
          "caption": "A day made better by you."
        }
      ],
      "memoryNotes": [
        "You make an ordinary day feel special.",
        "The photograph kept a moment. I kept how it felt to be with you.",
        "I don’t just miss these days. I miss you."
      ]
    }
  },
  ui: {"albumNotes":true},
  transitionHint: 'The camera and film lead into the first words. Start the camera in the preview to watch this sequence.',
  transitionFields: "^(film|openingFilm)",
});
