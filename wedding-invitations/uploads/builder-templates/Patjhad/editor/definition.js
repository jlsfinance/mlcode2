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
  id: "patjhad",
  family: "classic",
  classicModel: "PatjhadModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  moreFamilyNames: true,
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'A letter for our forever', invitationHint:'Your family names gather on autumn leaves before the invitation opens.', eventsHint:'Choose an autumn celebration scene, or add your own photograph.', scenes:[['garden','Autumn garden'],['evening','Amber evening'],['vows','Garden vows']], previewHint:'brush the leaves aside, then touch the hearts', musicTitle:'A melody for our autumn', soundtrack:'Use the sample instrumental', footer:'Autumn gardens · Personal photographs · Guest RSVP' },
});
