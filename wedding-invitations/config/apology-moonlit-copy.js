(function(root,factory){if(typeof module === "object" && module.exports)module.exports=factory();else root.EA_APOLOGY_MOONLIT_COPY=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){return [
  {
    "id": "opening",
    "label": "Letter & painted portrait",
    "hint": "Upload the portrait the brush will reveal, then write the words around your letter.",
    "target": "opening",
    "fields": [
      {
        "key": "openingTitle",
        "label": "Opening title",
        "defaultValue": "A little letter.\nA lot of feeling.",
        "maxLength": 160,
        "selector": ".intro h1",
        "multiline": true
      },
      {
        "key": "openingSubtitle",
        "label": "Opening introduction",
        "defaultValue": "Something made just for you.",
        "maxLength": 240,
        "selector": ".intro-line"
      },
      {
        "key": "openingPortraitTitle",
        "label": "Portrait title",
        "defaultValue": "A portrait, painted just for you.",
        "maxLength": 160,
        "selector": "#letter-title"
      },
      {
        "key": "openingCloud",
        "label": "Words above the painting",
        "defaultValue": "I am really sorry…",
        "maxLength": 140,
        "selector": ".cloud-words"
      },
      {
        "key": "openingMore",
        "label": "Continue to your story",
        "defaultValue": "There’s a little more for you ↓",
        "maxLength": 120,
        "selector": "[data-enter-story]",
        "secondary": true
      },
      {
        "key": "openingWaiting",
        "label": "Before the letter is collected",
        "defaultValue": "A letter, just for you.",
        "maxLength": 120,
        "secondary": true
      },
      {
        "key": "openingWaitingHint",
        "label": "Collecting instruction",
        "defaultValue": "Pull it gently. Or simply tap.",
        "maxLength": 120,
        "secondary": true
      },
      {
        "key": "openingHeld",
        "label": "Before the moon seal opens",
        "defaultValue": "Only you can open this.",
        "maxLength": 120,
        "secondary": true
      },
      {
        "key": "openingHeldHint",
        "label": "Opening instruction",
        "defaultValue": "Tap the moon seal.",
        "maxLength": 120,
        "secondary": true
      },
      {
        "key": "portraitWaiting",
        "label": "Waiting caption",
        "defaultValue": "Some feelings take their time.",
        "maxLength": 160,
        "secondary": true
      },
      {
        "key": "portraitSketching",
        "label": "Drawing caption",
        "defaultValue": "First, the little details.",
        "maxLength": 160,
        "secondary": true
      },
      {
        "key": "portraitPainting",
        "label": "Colour caption",
        "defaultValue": "Slowly, a little colour.",
        "maxLength": 160,
        "secondary": true
      },
      {
        "key": "portraitFinished",
        "label": "Finished painting caption",
        "defaultValue": "A little colour. A feeling that stays.",
        "maxLength": 160,
        "secondary": true
      },
      {
        "key": "pageTitle",
        "label": "Browser title",
        "defaultValue": "The Moonlit Post — for {to}",
        "maxLength": 180,
        "secondary": true
      }
    ]
  },
  {
    "id": "hero",
    "label": "First words & painted gallery",
    "hint": "Choose the photos for your brush-painted gallery and add your first words. Photos are optional.",
    "target": "#our-little-place",
    "fields": [
      {
        "key": "heroDedication",
        "label": "Dedication",
        "defaultValue": "For {to}, with all my heart.",
        "maxLength": 200,
        "selector": ".hero-dedication"
      },
      {
        "key": "heroDescription",
        "label": "Introduction",
        "defaultValue": "Thoda sa sorry. Aur tumhare liye,\nbahut saara pyaar.",
        "maxLength": 600,
        "selector": ".story-hero .story-copy",
        "multiline": true
      },
      {
        "key": "heroScroll",
        "label": "Continue cue",
        "defaultValue": "A little scroll. A little more us.",
        "maxLength": 120,
        "selector": ".hero-first-scroll span",
        "secondary": true
      },
      {
        "key": "heroSmallNote",
        "label": "Painting margin note",
        "defaultValue": "you, in every little colour.",
        "maxLength": 200,
        "selector": ".hero-small-note"
      },
      {
        "key": "teddyMessage",
        "label": "Teddy note",
        "defaultValue": "For the days\nyou need a hug.",
        "maxLength": 200,
        "selector": "[data-teddy-copy]",
        "multiline": true
      },
      {
        "key": "teddyHint",
        "label": "Teddy instruction",
        "defaultValue": "Tap once. A little heart for you.",
        "maxLength": 160,
        "selector": "[data-teddy-guidance]",
        "secondary": true
      },
      {
        "key": "teddySending",
        "label": "Heart being sent",
        "defaultValue": "Thoda sa pyaar, tum tak.",
        "maxLength": 200
      },
      {
        "key": "teddySendingHint",
        "label": "Heart caption",
        "defaultValue": "From my heart, to yours.",
        "maxLength": 160,
        "secondary": true
      },
      {
        "key": "teddyFinished",
        "label": "Delivered heart note",
        "defaultValue": "Ek chhota sa hug. Dil se, tum tak.",
        "maxLength": 200
      },
      {
        "key": "teddyFinishedHint",
        "label": "Delivered heart caption",
        "defaultValue": "Just for you. ♡",
        "maxLength": 160,
        "secondary": true
      }
    ],
    "core": "headline"
  },
  {
    "id": "photos",
    "label": "Memory postcards",
    "target": "#little-memories",
    "fields": [
      {
        "key": "memoryKicker",
        "label": "Memory chapter label",
        "defaultValue": "01 / my favourite little things",
        "maxLength": 150,
        "selector": ".memory-scene .story-kicker",
        "secondary": true
      },
      {
        "key": "memoryTitle",
        "label": "Memory heading",
        "defaultValue": "Not big moments.\nJust you.",
        "maxLength": 240,
        "selector": "#memories-title",
        "multiline": true
      },
      {
        "key": "memoryIntro",
        "label": "Memory introduction",
        "defaultValue": "Wahi hansi. Wahi chhoti chhoti baatein.\nJo din ko thoda aur achha bana deti thi.",
        "maxLength": 600,
        "selector": ".memory-scene .story-copy",
        "multiline": true
      },
      {
        "key": "memoryLabel1",
        "label": "Postcard 1 reverse label",
        "defaultValue": "A LITTLE THING I LOVE",
        "maxLength": 140,
        "selector": ".postcard-back small",
        "index": 0
      },
      {
        "key": "memoryNote1",
        "label": "Postcard 1 reverse note",
        "defaultValue": "The way an ordinary moment feels softer with you in it.",
        "maxLength": 800,
        "selector": ".postcard-back strong",
        "index": 0
      },
      {
        "key": "memoryLabel2",
        "label": "Postcard 2 reverse label",
        "defaultValue": "IF I COULD KEEP ONE THING",
        "maxLength": 140,
        "selector": ".postcard-back small",
        "index": 1
      },
      {
        "key": "memoryNote2",
        "label": "Postcard 2 reverse note",
        "defaultValue": "More unhurried days. More silly little conversations. More us.",
        "maxLength": 800,
        "selector": ".postcard-back strong",
        "index": 1
      },
      {
        "key": "memoryLabel3",
        "label": "Postcard 3 reverse label",
        "defaultValue": "STILL MY FAVOURITE THOUGHT",
        "maxLength": 140,
        "selector": ".postcard-back small",
        "index": 2
      },
      {
        "key": "memoryNote3",
        "label": "Postcard 3 reverse note",
        "defaultValue": "Not a perfect day. Just a small, happy one with you.",
        "maxLength": 800,
        "selector": ".postcard-back strong",
        "index": 2
      },
      {
        "key": "memoryHint",
        "label": "Postcard instruction",
        "defaultValue": "Swipe a little.\nTap a photo.",
        "maxLength": 150,
        "selector": ".memory-navigation p",
        "multiline": true,
        "secondary": true
      },
      {
        "key": "memoryWhisper",
        "label": "After the memories",
        "defaultValue": "Little things. Never small to me.",
        "maxLength": 240,
        "selector": ".memory-whisper"
      }
    ],
    "core": "photos",
    "hint": "Add or remove memory postcards here. The painted portrait and gallery have their own photo controls in the first two sections."
  },
  {
    "id": "letter",
    "label": "Your apology",
    "target": ".note-scene",
    "fields": [
      {
        "key": "letterKicker",
        "label": "Letter chapter label",
        "defaultValue": "02 / without the excuses",
        "maxLength": 150,
        "selector": ".note-scene .story-kicker",
        "secondary": true
      },
      {
        "key": "letterTitle",
        "label": "Letter heading",
        "defaultValue": "Pehle, ek\nsachcha sorry.",
        "maxLength": 240,
        "selector": "#note-title",
        "multiline": true
      },
      {
        "key": "letterIntro",
        "label": "Letter introduction",
        "defaultValue": "You deserved more care from me.\nI’m sorry for the hurt I caused.",
        "maxLength": 600,
        "selector": ".note-scene .story-copy",
        "multiline": true
      },
      {
        "key": "typedLine1",
        "label": "Typed line 1",
        "defaultValue": "Dear {to},",
        "maxLength": 100,
        "selector": ".tw-line-guide",
        "index": 0
      },
      {
        "key": "typedLine2",
        "label": "Typed line 2",
        "defaultValue": "I’m sorry I hurt you.",
        "maxLength": 100,
        "selector": ".tw-line-guide",
        "index": 1
      },
      {
        "key": "typedLine3",
        "label": "Typed line 3",
        "defaultValue": "You deserved more care.",
        "maxLength": 100,
        "selector": ".tw-line-guide",
        "index": 2
      },
      {
        "key": "typedLine4",
        "label": "Typed line 4",
        "defaultValue": "I’m here to listen.",
        "maxLength": 100,
        "selector": ".tw-line-guide",
        "index": 3
      },
      {
        "key": "typedLine5",
        "label": "Typed line 5",
        "defaultValue": "With love, {from}.",
        "maxLength": 100,
        "selector": ".tw-line-guide",
        "index": 4
      },
      {
        "key": "letterSalutation",
        "label": "Personal letter greeting",
        "defaultValue": "Dear {to},",
        "maxLength": 160,
        "selector": ".tw-salutation"
      },
      {
        "key": "letterPaperTitle",
        "label": "Personal letter title",
        "defaultValue": "I’m really sorry.",
        "maxLength": 160,
        "selector": ".tw-sorry-title"
      },
      {
        "key": "letterSignature",
        "label": "Personal letter signature",
        "defaultValue": "With love,\n{from}",
        "maxLength": 220,
        "selector": ".tw-letter-close",
        "multiline": true
      }
    ],
    "core": "message"
  },
  {
    "id": "promises",
    "label": "Your stitched promises",
    "target": ".promise-scene",
    "fields": [
      {
        "key": "promiseKicker",
        "label": "Promise chapter label",
        "defaultValue": "03 / after the words",
        "maxLength": 150,
        "selector": ".promise-scene .story-kicker",
        "secondary": true
      },
      {
        "key": "promiseTitle",
        "label": "Promise heading",
        "defaultValue": "Pyaar, roz\nbuna jaata hai.",
        "maxLength": 240,
        "selector": "#promise-title",
        "multiline": true
      },
      {
        "key": "promiseIntro",
        "label": "Promise introduction",
        "defaultValue": "Badi badi baaton se nahi.\nChhote chhote khayaal se.",
        "maxLength": 600,
        "selector": ".promise-scene .story-copy",
        "multiline": true
      },
      {
        "key": "promiseWaiting",
        "label": "Before stitching",
        "defaultValue": "Thoda sa waqt.\nThoda aur khayaal.",
        "maxLength": 300,
        "selector": "[data-stitch-copy]",
        "multiline": true
      },
      {
        "key": "promiseWaitingLabel",
        "label": "Before stitching label",
        "defaultValue": "ONE STITCH AT A TIME",
        "maxLength": 140,
        "selector": "[data-stitch-label]",
        "secondary": true
      },
      {
        "key": "promiseWaitingCenter",
        "label": "Unfinished heart words",
        "defaultValue": "one little\npromise.",
        "maxLength": 80,
        "selector": "[data-stitch-center]",
        "multiline": true
      },
      {
        "key": "promiseLabel1",
        "label": "Promise 1 label",
        "defaultValue": "01 / POORI BAAT",
        "maxLength": 140
      },
      {
        "key": "promiseCenter1",
        "label": "Promise 1 heart word",
        "defaultValue": "listen.",
        "maxLength": 40
      },
      {
        "key": "promiseLabel2",
        "label": "Promise 2 label",
        "defaultValue": "02 / THODI NARMI",
        "maxLength": 140
      },
      {
        "key": "promiseCenter2",
        "label": "Promise 2 heart word",
        "defaultValue": "understand.",
        "maxLength": 40
      },
      {
        "key": "promiseLabel3",
        "label": "Promise 3 label",
        "defaultValue": "03 / ROZ KA SAATH",
        "maxLength": 140
      },
      {
        "key": "promiseCenter3",
        "label": "Promise 3 heart word",
        "defaultValue": "show up.",
        "maxLength": 40
      },
      {
        "key": "promiseCenterPrefix",
        "label": "Heart word introduction",
        "defaultValue": "a little",
        "maxLength": 40,
        "secondary": true
      },
      {
        "key": "promiseSummaryLabel",
        "label": "Finished promises label",
        "defaultValue": "THREE LITTLE PROMISES",
        "maxLength": 140,
        "secondary": true
      },
      {
        "key": "promiseSummaryCenter",
        "label": "Finished heart words",
        "defaultValue": "every day.\nwith care.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "promiseFinishedHint",
        "label": "After stitching",
        "defaultValue": "Little things. Practised every day.",
        "maxLength": 200,
        "secondary": true
      }
    ],
    "core": "promises"
  },
  {
    "id": "rose",
    "label": "Your petal-by-petal rose",
    "target": ".rose-scene",
    "fields": [
      {
        "key": "roseKicker",
        "label": "Rose chapter label",
        "defaultValue": "04 / just because",
        "maxLength": 150,
        "selector": ".rose-scene .story-kicker",
        "secondary": true
      },
      {
        "key": "roseTitle",
        "label": "Rose heading",
        "defaultValue": "Aur yeh,\nsirf tumhare liye.",
        "maxLength": 240,
        "selector": "#rose-title",
        "multiline": true
      },
      {
        "key": "roseIntro",
        "label": "Rose introduction",
        "defaultValue": "Kuch chhoti si baatein.\nEk gulab banne tak.",
        "maxLength": 600,
        "selector": ".rose-scene .story-copy",
        "multiline": true
      },
      {
        "key": "roseStudioLabel",
        "label": "Rose margin label",
        "defaultValue": "A LITTLE LOVE, PETAL BY PETAL",
        "maxLength": 150,
        "selector": ".petal-studio-label",
        "secondary": true
      },
      {
        "key": "roseGreeting",
        "label": "Rose letter greeting",
        "defaultValue": "{to},",
        "maxLength": 100,
        "selector": ".rose-salutation"
      },
      {
        "key": "roseLetter1",
        "label": "Rose letter first paragraph",
        "defaultValue": "Har chhoti si baat mein,\ntumhara khayaal.",
        "maxLength": 350,
        "selector": ".rose-paper-letter p",
        "index": 1,
        "multiline": true
      },
      {
        "key": "roseLetter2",
        "label": "Rose letter second paragraph",
        "defaultValue": "Koi jaldi nahi.\nBas, tum mere liye\nbahut khaas ho.",
        "maxLength": 350,
        "selector": ".rose-paper-letter p",
        "index": 2,
        "multiline": true
      },
      {
        "key": "roseSignature",
        "label": "Rose letter signature",
        "defaultValue": "— {from}.",
        "maxLength": 100,
        "selector": ".rose-signature"
      },
      {
        "key": "petal1",
        "label": "Petal 1 words",
        "defaultValue": "Tumhara\nsukoon.",
        "maxLength": 70,
        "multiline": true
      },
      {
        "key": "petal2",
        "label": "Petal 2 words",
        "defaultValue": "Tumhari\nhasi.",
        "maxLength": 70,
        "multiline": true
      },
      {
        "key": "petal3",
        "label": "Petal 3 words",
        "defaultValue": "Tumhara\nsaath.",
        "maxLength": 22,
        "multiline": true
      },
      {
        "key": "petal4",
        "label": "Petal 4 words",
        "defaultValue": "Tumhara\nsukoon.",
        "maxLength": 22,
        "multiline": true
      },
      {
        "key": "petal5",
        "label": "Petal 5 words",
        "defaultValue": "Tumhari\nhasi.",
        "maxLength": 22,
        "multiline": true
      },
      {
        "key": "petal6",
        "label": "Petal 6 words",
        "defaultValue": "Tumhara\nsaath.",
        "maxLength": 22,
        "multiline": true
      },
      {
        "key": "petal7",
        "label": "Petal 7 words",
        "defaultValue": "khayaal",
        "maxLength": 22
      },
      {
        "key": "petal8",
        "label": "Petal 8 words",
        "defaultValue": "narmi",
        "maxLength": 22
      },
      {
        "key": "petal9",
        "label": "Petal 9 words",
        "defaultValue": "saath",
        "maxLength": 22
      },
      {
        "key": "petal10",
        "label": "Petal 10 words",
        "defaultValue": "hansi",
        "maxLength": 22
      },
      {
        "key": "petal11",
        "label": "Petal 11 words",
        "defaultValue": "roz",
        "maxLength": 22
      },
      {
        "key": "petal12",
        "label": "Petal 12 words",
        "defaultValue": "sukoon",
        "maxLength": 22
      },
      {
        "key": "petal13",
        "label": "Petal 13 words",
        "defaultValue": "tum",
        "maxLength": 22
      },
      {
        "key": "petal14",
        "label": "Petal 14 words",
        "defaultValue": "pyaar",
        "maxLength": 22
      },
      {
        "key": "petal15",
        "label": "Petal 15 words",
        "defaultValue": "care",
        "maxLength": 22
      },
      {
        "key": "petal16",
        "label": "Petal 16 words",
        "defaultValue": "always",
        "maxLength": 22
      },
      {
        "key": "petal17",
        "label": "Petal 17 words",
        "defaultValue": "warmth",
        "maxLength": 22
      },
      {
        "key": "petal18",
        "label": "Petal 18 words",
        "defaultValue": "listen",
        "maxLength": 22
      },
      {
        "key": "petal19",
        "label": "Petal 19 words",
        "defaultValue": "us",
        "maxLength": 22
      },
      {
        "key": "petal20",
        "label": "Petal 20 words",
        "defaultValue": "hope",
        "maxLength": 22
      },
      {
        "key": "petal21",
        "label": "Petal 21 words",
        "defaultValue": "softly",
        "maxLength": 22
      },
      {
        "key": "petal22",
        "label": "Petal 22 words",
        "defaultValue": "you",
        "maxLength": 22
      },
      {
        "key": "petal23",
        "label": "Petal 23 words",
        "defaultValue": "home",
        "maxLength": 22
      },
      {
        "key": "petal24",
        "label": "Petal 24 words",
        "defaultValue": "love",
        "maxLength": 22
      },
      {
        "key": "petal25",
        "label": "Petal 25 words",
        "defaultValue": "us",
        "maxLength": 22
      }
    ]
  },
  {
    "id": "closing",
    "label": "Your last note",
    "target": ".closing-scene",
    "fields": [
      {
        "key": "closingKicker",
        "label": "Closing chapter label",
        "defaultValue": "05 / whenever you feel like it",
        "maxLength": 150,
        "selector": ".closing-scene .story-kicker",
        "secondary": true
      },
      {
        "key": "closingTitle",
        "label": "Closing heading",
        "defaultValue": "Phir kabhi,\nek lambi baat.",
        "maxLength": 240,
        "selector": "#closing-title",
        "multiline": true
      },
      {
        "key": "closingIntro",
        "label": "Closing introduction",
        "defaultValue": "Jab tumhara dil kare.\nTab tak, yeh chhota sa saath.",
        "maxLength": 600,
        "selector": ".closing-scene .story-copy",
        "multiline": true
      },
      {
        "key": "birdsSmallNote",
        "label": "Birds margin note",
        "defaultValue": "a little closer.",
        "maxLength": 140,
        "selector": ".lovebirds-small-note"
      },
      {
        "key": "birdsWaiting",
        "label": "Before the birds meet",
        "defaultValue": "A little closer, without a word.",
        "maxLength": 180,
        "selector": "[data-birds-guidance]",
        "secondary": true
      },
      {
        "key": "birdsMeeting",
        "label": "As the birds meet",
        "defaultValue": "Just a little company, until then.",
        "maxLength": 180,
        "secondary": true
      },
      {
        "key": "birdsFinished",
        "label": "After the birds meet",
        "defaultValue": "A little closer. In your own time.",
        "maxLength": 180,
        "secondary": true
      },
      {
        "key": "signoff",
        "label": "Your sign-off",
        "defaultValue": "With a little more care,\n{from}",
        "maxLength": 300,
        "selector": ".story-signoff",
        "multiline": true
      },
      {
        "key": "revisit",
        "label": "Revisit instruction",
        "defaultValue": "Read the little letter again ↶",
        "maxLength": 150,
        "selector": "[data-revisit-opening]",
        "secondary": true
      }
    ],
    "core": "closing"
  }
];});
