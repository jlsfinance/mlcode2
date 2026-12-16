/* Template-specific editor rules and model defaults. */
(function (root, definition) {
  if (typeof module === 'object' && module.exports) module.exports = definition;
  else (root.EverafterTemplateEditors ||= Object.create(null))[definition.id] = definition;
})(typeof globalThis !== 'undefined' ? globalThis : this, {
  id: "pocketful-of-sorry",
  family: "apology",
  publicContracts: {"config/apology-pocketful-copy.js":"apology-pocketful-copy.js"},
  apologyDefaults: {
    "id": "pocketful-of-sorry",
    "name": "Pocketful of Sorry",
    "defaults": {
      "from": "Rohan",
      "to": "Aanya",
      "headline": "Thoda sa sorry. Bahut saara pyaar.",
      "message": "Jo maine kaha, usse tumhe hurt hua. Aur uske liye main dil se sorry hoon. Mujhe dheere bolna chahiye tha, aur zyada sunna chahiye tha. Tumhari feelings mere liye important hain. Main samajhna chahta hoon, jab tum ready ho.",
      "promises": [
        "Pehle tumhari poori baat sununga. Reply dene ke liye nahi, samajhne ke liye.",
        "Galti meri ho toh sorry ko kal tak nahi chhodunga. I can choose kindness, even when we disagree.",
        "Tumhe space chahiye toh dunga. Aur jab hum baat karein, main sach mein present rahunga."
      ],
      "closing": "You don't have to feel okay right away. Main yahin hoon. Jab tum ready ho, let's find our way back to a softer conversation.",
      "photos": [
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp",
          "caption": "Chai, with a side of you."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/archive/detail.webp",
          "caption": "Nowhere to be. Just us."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp",
          "caption": "Those evenings we never wanted to end."
        },
        {
          "src": "/wedding-invitations/uploads/apology-assets/rain/detail.webp",
          "caption": "Room for so much more."
        }
      ]
    }
  },
  transitionHint: 'The ribbon and celebration lead into the first screen. Start the opening in the preview to watch this sequence.',
  transitionFields: "^(celebration|balloon)",
});
