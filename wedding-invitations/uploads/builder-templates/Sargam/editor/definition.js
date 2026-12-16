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
    ["closing","Closing message","closing.show"]
  ],
  legacyChapterTargets: {"opening":"#gate","hero":"#home","invitation":"#invitation","events":"#events","story":"#story","gallery":"#gallery","travel":"#travel","countdown":"#countdown","rsvp":"#rsvp","closing":"#closing-message"},
  id: "sargam",
  family: "classic",
  classicModel: "SargamModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'Sealed with love', invitationHint:'Guests touch the ruby seal to unfold your family invitation.', eventsHint:'Choose a living ceremony scene, or use your own still photograph.', scenes:[['mehendi','Jasmine garden'],['sangeet','Evening music'],['vows','Pearl mandap']], previewHint:'pull or tap the keepsake to begin', musicTitle:'A melody of forever', soundtrack:'Use Sargam soundtrack', footer:'Original films · Personal photographs · Guest RSVP' },
});
