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
    ["travel","Guest details","travel.show"],
    ["rsvp","Guest replies","rsvp.show"],
    ["closing","Closing message","closing.show"],
    ["countdown","Countdown"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing"},
  id: "amethyst",
  family: "classic",
  classicModel: "AmethystModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'The next chapter', invitationHint:'Your family invitation appears inside an opening heart-embossed book.', eventsHint:'Choose a lilac celebration scene, or add your own photograph.', scenes:[['garden','Lilac garden'],['evening','Starlight celebration'],['vows','Garden ceremony']], previewHint:'touch the doors to enter', musicTitle:'A melody for our forever', soundtrack:'Use the sample instrumental', footer:'A purple fantasy · Personal photographs · Guest RSVP' },
});
