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
  id: "neelangan",
  family: "classic",
  classicModel: "NeelanganModel",
  legacyValidation: {
    "photoCollections": [
      "gallery.photos"
    ]
  },
  legacyOrder: ['opening','transition','essentials','invitation','events','story','gallery','travel','rsvp','sections','music'],
  classicCopy: { invitationTitle:'A keepsake for our forever', invitationHint:'Your family invitation unfolds among painted gardens on warm parchment.', eventsHint:'Choose a matching celebration emblem, or add your own photograph.', scenes:[['mehendi','Mehendi'],['haldi','Haldi'],['evening','Sangeet'],['vows','The Wedding'],['reception','Reception'],['vidaai','Vidaai']], previewHint:'touch the invitation to begin', musicTitle:'A melody for our celebration', soundtrack:'Use the sample instrumental', footer:'Parchment & lapis · Personal photographs · Guest RSVP' },
  legacyCeremonyArtwork: { garden: 'mehendi' },
});
