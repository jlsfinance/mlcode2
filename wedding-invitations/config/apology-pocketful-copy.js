/* Editable words for the original Pocketful experience. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EA_APOLOGY_POCKETFUL_COPY=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){return [
  {
    "id": "opening",
    "label": "The ribbon opening",
    "hint": "Invite them into a little world made for them. Keep the title short, and let the subtitle sound like you.",
    "target": "opening",
    "fields": [
      {
        "key": "openingTitle",
        "label": "Opening title",
        "defaultValue": "A little something, just for you.",
        "maxLength": 130
      },
      {
        "key": "openingSubtitle",
        "label": "Opening invitation",
        "defaultValue": "Made with a little care. Open in your own time.",
        "maxLength": 180
      },
      {
        "key": "openingKicker",
        "label": "Small line above the title",
        "defaultValue": "BEFORE THE WORDS",
        "maxLength": 70,
        "secondary": true
      },
      {
        "key": "openingSkipLabel",
        "label": "Skip opening button",
        "defaultValue": "Skip opening ↗",
        "maxLength": 45,
        "secondary": true
      },
      {
        "key": "openingReplayLabel",
        "label": "Replay opening button",
        "defaultValue": "↻ Replay opening",
        "maxLength": 45,
        "secondary": true
      },
      {
        "key": "celebrationSkipLabel",
        "label": "Skip celebration button",
        "defaultValue": "Skip celebration ↗",
        "maxLength": 45,
        "secondary": true
      },
      {
        "key": "celebrationStatus",
        "label": "Celebration announcement",
        "defaultValue": "A little celebration, just for you.",
        "maxLength": 150,
        "secondary": true
      },
      {
        "key": "parcelCaption",
        "label": "Little card title",
        "defaultValue": "a pocketful of sorry",
        "maxLength": 60
      },
      {
        "key": "parcelPullLabel",
        "label": "Ribbon instruction",
        "defaultValue": "Pull gently",
        "maxLength": 28,
        "secondary": true
      },
      {
        "key": "balloonInflateCaption",
        "label": "As the balloon fills",
        "defaultValue": "A little more love,\ncoming your way.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "balloonPopCaption",
        "label": "As the ribbons fall",
        "defaultValue": "A little celebration.\nJust for you.",
        "maxLength": 100,
        "multiline": true
      }
    ]
  },
  {
    "id": "hero",
    "label": "The first screen",
    "hint": "Say who this is for, and what you want them to feel before they scroll. {to} and {from} use the names above.",
    "target": "#home",
    "core": "headline",
    "fields": [
      {
        "key": "heroDedication",
        "label": "Dedication",
        "defaultValue": "For {to}, with all my heart.",
        "maxLength": 140
      },
      {
        "key": "heroSender",
        "label": "From you",
        "defaultValue": "from {from}",
        "maxLength": 100
      },
      {
        "key": "heroKicker",
        "label": "Small line above the headline",
        "defaultValue": "A little sorry. A whole lot of us.",
        "maxLength": 110,
        "secondary": true
      },
      {
        "key": "heroDescription",
        "label": "Words below the headline",
        "defaultValue": "Meri baat thodi ulajh gayi thi.\nPar tumhare liye pyaar, kabhi nahi.",
        "maxLength": 280,
        "multiline": true
      },
      {
        "key": "heroCue",
        "label": "Scroll invitation",
        "defaultValue": "There's a little note for you.",
        "maxLength": 100,
        "secondary": true
      },
      {
        "key": "heroCueDetail",
        "label": "Second line of the invitation",
        "defaultValue": "Whenever you're ready.",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "heroKeepsake",
        "label": "Small handwritten note",
        "defaultValue": "a small world, just for us.",
        "maxLength": 100
      },
      {
        "key": "pageTitle",
        "label": "Browser tab title",
        "defaultValue": "A pocketful of sorry, for {to}",
        "maxLength": 160,
        "secondary": true
      }
    ]
  },
  {
    "id": "delivery",
    "label": "The envelope and apology",
    "hint": "Write what you want to say gently. The tiny letter is for one clear thought; your longer apology belongs on the paper beside it.",
    "target": "#delivery",
    "core": "message",
    "fields": [
      {
        "key": "deliveryKicker",
        "label": "Chapter label",
        "defaultValue": "01 / something I should have said",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "deliveryHeading",
        "label": "Envelope section heading",
        "defaultValue": "Some words are better\nsaid ",
        "maxLength": 110,
        "multiline": true
      },
      {
        "key": "deliveryAccent",
        "label": "Emphasized heading ending",
        "defaultValue": "softly.",
        "maxLength": 70
      },
      {
        "key": "deliveryIntro",
        "label": "Envelope section introduction",
        "defaultValue": "No grand excuse. Just a little honesty, folded with care.",
        "maxLength": 240
      },
      {
        "key": "envelopeLabel",
        "label": "Handwriting above the envelope",
        "defaultValue": "A little note, sealed with love.",
        "maxLength": 100
      },
      {
        "key": "letterGreeting",
        "label": "Tiny letter greeting",
        "defaultValue": "Dear {to},",
        "maxLength": 100
      },
      {
        "key": "letterMessage",
        "label": "The thought inside the tiny letter",
        "defaultValue": "You're more important\nthan winning an argument.",
        "maxLength": 170,
        "multiline": true,
        "hint": "One or two short sentences fit this little piece of paper best."
      },
      {
        "key": "letterSignature",
        "label": "Tiny letter signature",
        "defaultValue": "With love, {from}",
        "maxLength": 110
      },
      {
        "key": "envelopeAddress",
        "label": "Words on the envelope",
        "defaultValue": "for my favourite person",
        "maxLength": 80
      },
      {
        "key": "envelopeClosedHint",
        "label": "Envelope instruction",
        "defaultValue": "Tap the little seal. A small note, just for you.",
        "maxLength": 140,
        "secondary": true
      },
      {
        "key": "envelopeOpenResponse",
        "label": "After the envelope opens",
        "defaultValue": "Some things matter more than being right. You're one of them.",
        "maxLength": 240
      },
      {
        "key": "apologyGreeting",
        "label": "Long apology greeting",
        "defaultValue": "Hey, {to}.",
        "maxLength": 110
      },
      {
        "key": "apologySignoff",
        "label": "Words above your signature",
        "defaultValue": "with a softer heart,",
        "maxLength": 100
      }
    ]
  },
  {
    "id": "tea",
    "label": "A little warmth",
    "hint": "Use the tea scene to invite a slower conversation. These three little lines appear as the tea pours.",
    "target": ".tea-pour-section",
    "fields": [
      {
        "key": "teaKicker",
        "label": "Chapter label",
        "defaultValue": "02 / a little warmth, for us",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "teaHeading",
        "label": "Tea heading",
        "defaultValue": "Ek cup tumhara.\nEk cup ",
        "maxLength": 110,
        "multiline": true
      },
      {
        "key": "teaAccent",
        "label": "Emphasized heading ending",
        "defaultValue": "mera.",
        "maxLength": 70
      },
      {
        "key": "teaIntro",
        "label": "Invitation, first line",
        "defaultValue": "We don't have to find all the right words at once.",
        "maxLength": 160
      },
      {
        "key": "teaIntroSecond",
        "label": "Invitation, second line",
        "defaultValue": "Pehle chai. Phir, tumhari poori baat.",
        "maxLength": 160
      },
      {
        "key": "teaCupNote",
        "label": "Handwriting below the cup",
        "defaultValue": "Your cup is right here.",
        "maxLength": 90
      },
      {
        "key": "teaBeatOne",
        "label": "As the pour begins",
        "defaultValue": "Thoda sa sukoon.\nBas, tum aur main.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "teaBeatTwo",
        "label": "As the cup fills",
        "defaultValue": "You talk. I'll listen.\nPoore dil se.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "teaBeatThree",
        "label": "As the cups settle",
        "defaultValue": "And if the chai goes cold,\nwe'll make another.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "teaCue",
        "label": "Scroll instruction",
        "defaultValue": "Scroll a little. Let me pour.",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "teaStillNote",
        "label": "Quiet version of the scene",
        "defaultValue": "Some things deserve our time.",
        "maxLength": 140
      }
    ]
  },
  {
    "id": "promises",
    "label": "Three promises",
    "hint": "Name three small, believable changes. Each video has a title, a short whisper, and your promise.",
    "target": "#little-promises",
    "core": "promises",
    "fields": [
      {
        "key": "promisesKicker",
        "label": "Chapter label",
        "defaultValue": "03 / small things I can do better",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "promisesHeading",
        "label": "Promise heading",
        "defaultValue": "Little things.",
        "maxLength": 100
      },
      {
        "key": "promisesAccent",
        "label": "Emphasized heading ending",
        "defaultValue": "Chosen with care.",
        "maxLength": 100
      },
      {
        "key": "promisesIntro",
        "label": "Promise introduction",
        "defaultValue": "My time. A softer heart. A little more care.",
        "maxLength": 240
      },
      {
        "key": "promiseTitle1",
        "label": "Promise 1 title",
        "defaultValue": "Time",
        "maxLength": 45
      },
      {
        "key": "promiseWhisper1",
        "label": "Promise 1 whisper",
        "defaultValue": "I'll listen.",
        "maxLength": 100
      },
      {
        "key": "promiseTitle2",
        "label": "Promise 2 title",
        "defaultValue": "Softness",
        "maxLength": 45
      },
      {
        "key": "promiseWhisper2",
        "label": "Promise 2 whisper",
        "defaultValue": "I'll put us first.",
        "maxLength": 100
      },
      {
        "key": "promiseTitle3",
        "label": "Promise 3 title",
        "defaultValue": "Care",
        "maxLength": 45
      },
      {
        "key": "promiseWhisper3",
        "label": "Promise 3 whisper",
        "defaultValue": "I'll be here.",
        "maxLength": 100
      },
      {
        "key": "promisesFooter",
        "label": "Handwritten promise ending",
        "defaultValue": "Not perfect overnight. A little better, every day.",
        "maxLength": 180
      }
    ]
  },
  {
    "id": "memories",
    "label": "Your little mixtape",
    "hint": "Choose photographs that mean something to both of you, then introduce the little moments you want to remember.",
    "target": "#memory-section",
    "core": "photos",
    "fields": [
      {
        "key": "memoriesKicker",
        "label": "Chapter label",
        "defaultValue": "04 / room for the good bits",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "memoriesHeading",
        "label": "Memory heading",
        "defaultValue": "The good bits.",
        "maxLength": 110
      },
      {
        "key": "memoriesAccent",
        "label": "Emphasized heading ending",
        "defaultValue": "On repeat.",
        "maxLength": 100
      },
      {
        "key": "memoriesIntro",
        "label": "Memory introduction",
        "defaultValue": "The walks. The chai. The absolutely-nothing laughs.\nMy favourite moments always have a little you in them.",
        "maxLength": 280,
        "multiline": true
      },
      {
        "key": "mixtapeNote",
        "label": "Handwriting above the tape",
        "defaultValue": "a mixtape of our little things.",
        "maxLength": 110
      },
      {
        "key": "cassetteSide",
        "label": "Tape side label",
        "defaultValue": "SIDE A",
        "maxLength": 20,
        "secondary": true
      },
      {
        "key": "cassetteTitle",
        "label": "Tape title",
        "defaultValue": "the good bits",
        "maxLength": 45,
        "secondary": true
      },
      {
        "key": "cassetteFavourite",
        "label": "Small tape label",
        "defaultValue": "FOREVER A FAVOURITE",
        "maxLength": 40,
        "secondary": true
      },
      {
        "key": "cassetteCenter",
        "label": "Words between the reels",
        "defaultValue": "little moments\nworth keeping",
        "maxLength": 50,
        "secondary": true,
        "multiline": true
      },
      {
        "key": "cassetteVolume",
        "label": "Tape volume label",
        "defaultValue": "LOVE / VOL. 01",
        "maxLength": 35,
        "secondary": true
      },
      {
        "key": "cassetteMadeFor",
        "label": "Tape dedication label",
        "defaultValue": "MADE FOR US",
        "maxLength": 35,
        "secondary": true
      },
      {
        "key": "memoryFrameLabel",
        "label": "Label above each photograph",
        "defaultValue": "OUR LITTLE THINGS",
        "maxLength": 40,
        "secondary": true
      },
      {
        "key": "memoriesFooter",
        "label": "Handwriting after the photos",
        "defaultValue": "Here's to all the little things still to come.",
        "maxLength": 180
      }
    ]
  },
  {
    "id": "quiet",
    "label": "What you miss",
    "hint": "Make this unmistakably yours. Mention the everyday things only the two of you would recognise.",
    "target": ".almost-said",
    "fields": [
      {
        "key": "quietKicker",
        "label": "Chapter label",
        "defaultValue": "05 / jo kehna reh gaya",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "quietHeading",
        "label": "Quiet moment heading",
        "defaultValue": "I miss the",
        "maxLength": 100
      },
      {
        "key": "quietAccent",
        "label": "Emphasized heading ending",
        "defaultValue": "little things.",
        "maxLength": 100
      },
      {
        "key": "quietLineOne",
        "label": "The first little thing you miss",
        "defaultValue": "Tumhara “ghar pahunch gaye?” poochhna.\nBina wajah ek photo bhejna.",
        "maxLength": 400,
        "multiline": true
      },
      {
        "key": "quietLineTwo",
        "label": "What still makes you think of them",
        "defaultValue": "Din mein kuch bhi achha hota hai,\nab bhi sabse pehle tumhe batane ka mann karta hai.",
        "maxLength": 400,
        "multiline": true
      },
      {
        "key": "quietLineThree",
        "label": "One ordinary moment you want again",
        "defaultValue": "Ek aur shaam. Thodi si chai.\nAur tumhari poori baat.",
        "maxLength": 400,
        "multiline": true
      }
    ]
  },
  {
    "id": "closing",
    "label": "A hug and room to answer",
    "hint": "Finish with affection and space. Write a kind response for either answer, without asking them to hurry.",
    "target": "#with-love",
    "core": "closing",
    "fields": [
      {
        "key": "closingKicker",
        "label": "Chapter label",
        "defaultValue": "06 / the rest can take its time",
        "maxLength": 90,
        "secondary": true
      },
      {
        "key": "closingHeading",
        "label": "Closing heading",
        "defaultValue": "A little sorry.\nA whole lot of ",
        "maxLength": 130,
        "multiline": true
      },
      {
        "key": "closingAccent",
        "label": "Emphasized heading ending",
        "defaultValue": "pyaar.",
        "maxLength": 80
      },
      {
        "key": "teddyCaption",
        "label": "The teddy caption",
        "defaultValue": "Until the next real hug.",
        "maxLength": 140
      },
      {
        "key": "teddyHugLabel",
        "label": "Hug button",
        "defaultValue": "A little hug for you",
        "maxLength": 70,
        "secondary": true
      },
      {
        "key": "teddyHugResponse",
        "label": "After they accept the little hug",
        "defaultValue": "A little hug, with all my heart. Take it whenever you feel ready.",
        "maxLength": 240
      },
      {
        "key": "teddyHugCaption",
        "label": "Caption after the hug",
        "defaultValue": "Thoda sa paas. A whole lot of pyaar.",
        "maxLength": 140
      },
      {
        "key": "teddyWaitCaption",
        "label": "Caption if they need time",
        "defaultValue": "No hurry. Your hug can wait.",
        "maxLength": 140
      },
      {
        "key": "choiceSmileLabel",
        "label": "First answer button",
        "defaultValue": "A tiny smile for now",
        "maxLength": 80,
        "secondary": true
      },
      {
        "key": "choiceTimeLabel",
        "label": "Second answer button",
        "defaultValue": "I need a little time",
        "maxLength": 80,
        "secondary": true
      },
      {
        "key": "choiceInvitation",
        "label": "Words before they choose",
        "defaultValue": "Whatever you feel, there's room for it here.",
        "maxLength": 240
      },
      {
        "key": "choiceSmileResponse",
        "label": "Your response to a tiny smile",
        "defaultValue": "Bas, itni si muskurahat… mere liye bahut hai. Thank you for this little beginning. Ab thoda aur sununga, aur thoda aur sambhalunga. Tumhe bhi, aur humein bhi.",
        "maxLength": 800,
        "multiline": true
      },
      {
        "key": "choiceTimeResponse",
        "label": "Your response if they need time",
        "defaultValue": "Theek hai. Take all the time you need. Tumhe jaldi theek feel karne ki zarurat nahi. Main is baar tumhari space ko bhi pyaar se sambhalunga. This little note will be right here.",
        "maxLength": 800,
        "multiline": true
      },
      {
        "key": "closingSignature",
        "label": "Final signature",
        "defaultValue": "from {from}, with all the little things.",
        "maxLength": 180
      },
      {
        "key": "backToTopLabel",
        "label": "Back to the beginning link",
        "defaultValue": "back to the beginning ↑",
        "maxLength": 70,
        "secondary": true
      },
      {
        "key": "soundOnLabel",
        "label": "Music playing label",
        "defaultValue": "Sound on",
        "maxLength": 35,
        "secondary": true
      },
      {
        "key": "soundOffLabel",
        "label": "Music off label",
        "defaultValue": "Sound off",
        "maxLength": 35,
        "secondary": true
      }
    ]
  }
];});
