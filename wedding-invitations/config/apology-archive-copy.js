/* Guided writing sections for the original Us Archive experience. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EA_APOLOGY_ARCHIVE_COPY=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){return [
  {
    "id": "opening",
    "label": "The camera invitation",
    "hint": "Ask a question only the two of you would understand. Your first three photographs become memories; the fourth is the little apology.",
    "target": ".ap-opening",
    "fields": [
      {
        "key": "openingTitle",
        "label": "The question above the camera",
        "defaultValue": "Do you remember\nwho clicked these pictures?",
        "maxLength": 130,
        "multiline": true
      },
      {
        "key": "openingKicker",
        "label": "Small opening label",
        "defaultValue": "A MEMORY, JUST FOR YOU",
        "maxLength": 65,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "openingSubtitle",
        "label": "Before the first photograph",
        "defaultValue": "Tap the shutter. Let's find out.",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "filmTitle",
        "label": "The first words in the film",
        "defaultValue": "The little things.\nStill everything.",
        "maxLength": 120,
        "multiline": true
      },
      {
        "key": "filmSubtitle",
        "label": "A thought beneath the film title",
        "defaultValue": "Some memories feel like coming home.",
        "maxLength": 160,
        "multiline": true
      },
      {
        "key": "filmKicker",
        "label": "First film label",
        "defaultValue": "A SMALL BEGINNING",
        "maxLength": 65,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "filmSecondKicker",
        "label": "Second film label",
        "defaultValue": "WITH A SOFTER HEART",
        "maxLength": 65,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "filmDedication",
        "label": "The film dedication",
        "defaultValue": "For {to}.",
        "maxLength": 140,
        "multiline": true,
        "hint": "Use {to} to include their name automatically."
      },
      {
        "key": "filmSignature",
        "label": "Who the film is from",
        "defaultValue": "From {from}, with care.",
        "maxLength": 160,
        "multiline": true,
        "hint": "Use {from} to include your name automatically."
      },
      {
        "key": "openingSkipLabel",
        "label": "Skip-opening button",
        "defaultValue": "Skip opening ↗",
        "maxLength": 50,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "filmSkipLabel",
        "label": "Skip-film button",
        "defaultValue": "Skip film ↗",
        "maxLength": 50,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "openingReplayLabel",
        "label": "Replay button",
        "defaultValue": "↻ Replay opening",
        "maxLength": 55,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraCountLabel",
        "label": "Words beside the photo counter",
        "defaultValue": "little memories",
        "maxLength": 45,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraStampTop",
        "label": "Top of the small stamp",
        "defaultValue": "ONE OF ONE",
        "maxLength": 30,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraStampBottom",
        "label": "Bottom of the small stamp",
        "defaultValue": "KEEP THIS ONE",
        "maxLength": 30,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraShutterNote",
        "label": "The handwritten shutter note",
        "defaultValue": "a little smile?",
        "maxLength": 55,
        "multiline": true
      },
      {
        "key": "cameraInstruction",
        "label": "Instruction beneath the camera",
        "defaultValue": "TAP THE RED SHUTTER",
        "maxLength": 55,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraInstructionEnd",
        "label": "Second half of the camera instruction",
        "defaultValue": "KEEP THE FEELING",
        "maxLength": 55,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraPrintDedication",
        "label": "The dedication on each print",
        "defaultValue": "for {to}",
        "maxLength": 90,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraTeddyCaption",
        "label": "The fourth photograph: your little sorry",
        "defaultValue": "A little sorry. All my love.",
        "maxLength": 110,
        "multiline": true,
        "hint": "The teddy artwork and its stitched Sorry stay the same. These are your words under its photograph."
      },
      {
        "key": "cameraAfterFirst",
        "label": "After the first photograph",
        "defaultValue": "Remember this one? Click for another.",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "cameraAfterSecond",
        "label": "After the second photograph",
        "defaultValue": "One more little memory. Tap again.",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "cameraBeforeTeddy",
        "label": "Before the fourth photograph",
        "defaultValue": "One last click. This one is from my heart.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "cameraDeveloping",
        "label": "While a memory develops",
        "defaultValue": "A little memory, coming back to us…",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "cameraTeddyReveal",
        "label": "When the teddy appears",
        "defaultValue": "And this one… is for you.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "cameraReadyStatus",
        "label": "Shutter-ready announcement",
        "defaultValue": "The shutter is ready again.",
        "maxLength": 130,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "cameraStartStatus",
        "label": "First-shutter announcement",
        "defaultValue": "Four little pictures. Tap the shutter for the first.",
        "maxLength": 160,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "cameraDevelopingStatus",
        "label": "Developing announcement",
        "defaultValue": "Developing picture",
        "maxLength": 70,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "cameraTeddyStatus",
        "label": "Teddy-focus announcement",
        "defaultValue": "A little red teddy, holding one honest word: Sorry.",
        "maxLength": 160,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "openingFilmStatus",
        "label": "Film-opening announcement",
        "defaultValue": "Opening your little world.",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      }
    ]
  },
  {
    "id": "hero",
    "label": "The first words",
    "hint": "Tell them why you made this, in your own voice. Keep the first line short enough to feel like a greeting.",
    "target": "#home",
    "core": "headline",
    "fields": [
      {
        "key": "heroDedication",
        "label": "Their greeting",
        "defaultValue": "For {to}.\nMy favourite person. Still.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "heroSignature",
        "label": "Your signature",
        "defaultValue": "with love, {from}",
        "maxLength": 130,
        "multiline": true
      },
      {
        "key": "heroKicker",
        "label": "Small label above the main words",
        "defaultValue": "OUR MEMORIES. MY SORRY. SO MUCH LOVE.",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "heroIntro",
        "label": "The thought beneath your first words",
        "defaultValue": "Thodi si yaadein. Ek dil se sorry.\nAur tumhare liye, bahut saara pyaar.",
        "maxLength": 250,
        "multiline": true
      },
      {
        "key": "heroNextLabel",
        "label": "Link to your memories",
        "defaultValue": "Yaad hai, hum?",
        "maxLength": 70,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "heroNextHint",
        "label": "Link explanation",
        "defaultValue": "I wrote something behind these pictures.",
        "maxLength": 130,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "pageTitle",
        "label": "Browser tab title",
        "defaultValue": "The Us Archive — still so much love for you.",
        "maxLength": 160,
        "multiline": false,
        "secondary": true,
        "hint": "Use {to} or {from} to include your names in the shared page's title."
      }
    ]
  },
  {
    "id": "memories",
    "label": "Remember when?",
    "hint": "Choose three real moments. Describe what you remember feeling, not only where the photograph was taken.",
    "target": "#developing",
    "core": "photos",
    "fields": [
      {
        "key": "memoryDevelopingStatus",
        "label": "While the print develops",
        "defaultValue": "A little colour, coming back…",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "memoryWaitHint",
        "label": "Before the print is ready",
        "defaultValue": "Let this little memory come back…",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "memoryTurnHint",
        "label": "Invitation to turn the print",
        "defaultValue": "Turn it over. I left you a little love. ↗",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "memoryBackHint",
        "label": "After the print is turned",
        "defaultValue": "A little thing I wanted you to know. ↶",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "memoryKicker",
        "label": "Small chapter label",
        "defaultValue": "01 / YAAD HAI, HUM?",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "memoryTitle",
        "label": "Heading: first line",
        "defaultValue": "You were my",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "memoryTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "favourite part.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "memoryIntro",
        "label": "A thought beneath the heading",
        "defaultValue": "Let our photograph find its colour.\nThen turn it over. There’s something I never said.",
        "maxLength": 260,
        "multiline": true
      },
      {
        "key": "memoryWhisper1",
        "label": "What memory 1 makes you feel",
        "defaultValue": "I remember being happier\nbecause you were there.",
        "maxLength": 240,
        "multiline": true
      },
      {
        "key": "memoryWhisper2",
        "label": "What memory 2 makes you feel",
        "defaultValue": "There are a hundred little things about you\nthat a photograph can’t keep.",
        "maxLength": 240,
        "multiline": true
      },
      {
        "key": "memoryWhisper3",
        "label": "What memory 3 makes you feel",
        "defaultValue": "And out of everything I want to say,\nthis is the simplest: I love you.",
        "maxLength": 240,
        "multiline": true
      },
      {
        "key": "memoryScrollCue",
        "label": "The scroll invitation",
        "defaultValue": "A little scroll. A little us.",
        "maxLength": 100,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "skipToMemoriesLabel",
        "label": "Skip-to-memories accessibility link",
        "defaultValue": "Skip to the memories",
        "maxLength": 75,
        "multiline": true,
        "secondary": true
      }
    ]
  },
  {
    "id": "apology",
    "label": "The honest apology",
    "hint": "Name what you did and how it affected them. Take responsibility without asking them to feel better immediately.",
    "target": "#the-words",
    "core": "message",
    "fields": [
      {
        "key": "letterKicker",
        "label": "Small chapter label",
        "defaultValue": "02 / PEHLE, EK SACHCHA SORRY",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "letterTitle",
        "label": "Heading: first line",
        "defaultValue": "I miss us.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "letterTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "And I’m sorry I hurt you.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "letterIntro",
        "label": "A thought beneath the heading",
        "defaultValue": "Yaadein apni jagah. Tumhara dukh apni jagah.\nI want to understand what that moment felt like for you.",
        "maxLength": 260,
        "multiline": true
      },
      {
        "key": "letterSalutation",
        "label": "How you address them",
        "defaultValue": "Dear {to},",
        "maxLength": 130,
        "multiline": true
      },
      {
        "key": "letterSignature",
        "label": "Your letter sign-off",
        "defaultValue": "I love you. I want to do better.\n{from}",
        "maxLength": 230,
        "multiline": true
      },
      {
        "key": "letterPostscript",
        "label": "Your P.S.",
        "defaultValue": "P.S. Tumhari baat adhoori reh gayi thi. Main sunna chahta hoon.",
        "maxLength": 350,
        "multiline": true
      },
      {
        "key": "letterFootnote",
        "label": "The thought below the letter",
        "defaultValue": "The important part was always you.",
        "maxLength": 160,
        "multiline": true
      }
    ]
  },
  {
    "id": "rewrite",
    "label": "Say it differently",
    "hint": "Write the thought you want to leave behind, then the kinder words you genuinely mean. The two new lines are written by the pen.",
    "target": "#say-it-better",
    "fields": [
      {
        "key": "rewriteWritingStatus",
        "label": "While the pen writes",
        "defaultValue": "Finding a softer way to say it…",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "rewriteDoneLabel",
        "label": "Button after the thought is rewritten",
        "defaultValue": "This is what I mean.",
        "maxLength": 75,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "rewriteDoneStatus",
        "label": "After the new thought appears",
        "defaultValue": "I want to understand you. Tumhari feelings. Pehle.",
        "maxLength": 220,
        "multiline": true
      },
      {
        "key": "rewriteKicker",
        "label": "Small chapter label",
        "defaultValue": "03 / A LITTLE LESS PRIDE. A LITTLE MORE US.",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "rewriteTitle",
        "label": "Heading: first line",
        "defaultValue": "Let me say it",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "rewriteTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "a little better.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "rewriteIntro",
        "label": "A thought beneath the heading",
        "defaultValue": "The words I choose can bring us closer.\nThese are the ones I mean.",
        "maxLength": 260,
        "multiline": true
      },
      {
        "key": "rewriteAddress",
        "label": "The note address",
        "defaultValue": "For {to},",
        "maxLength": 130,
        "multiline": true
      },
      {
        "key": "rewriteBefore",
        "label": "The thought you want to change",
        "defaultValue": "I wanted to be right.",
        "maxLength": 90,
        "multiline": true
      },
      {
        "key": "rewriteAfterFirst",
        "label": "Your kinder thought: first line",
        "defaultValue": "I want to",
        "maxLength": 40,
        "multiline": true,
        "hint": "One short line works best with the writing pen."
      },
      {
        "key": "rewriteAfterSecond",
        "label": "Your kinder thought: second line",
        "defaultValue": "understand you.",
        "maxLength": 40,
        "multiline": true,
        "hint": "One short line works best with the writing pen."
      },
      {
        "key": "rewriteUnderstanding",
        "label": "Why you mean it",
        "defaultValue": "Tumhari feelings. Pehle.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "rewriteSignature",
        "label": "The note sign-off",
        "defaultValue": "With a softer heart,\n{from}",
        "maxLength": 160,
        "multiline": true
      },
      {
        "key": "rewriteButton",
        "label": "Invite them to rewrite the thought",
        "defaultValue": "Let me try again.",
        "maxLength": 70,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "rewriteInitialStatus",
        "label": "Before the thought is rewritten",
        "defaultValue": "A little courage. A kinder sentence.",
        "maxLength": 140,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "rewriteFootnote",
        "label": "The thought beneath the desk",
        "defaultValue": "Pyaar mein, tumhari baat sunna bhi pyaar hai.",
        "maxLength": 200,
        "multiline": true
      }
    ]
  },
  {
    "id": "promises",
    "label": "What will change",
    "hint": "Choose three specific things you can follow through on. The paper boats carry these promises together.",
    "target": "#same-side",
    "core": "promises",
    "fields": [
      {
        "key": "waterTouchedResponse",
        "label": "After they touch the water",
        "defaultValue": "Tumhari baat. Mere liye zaroori hai.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "boatsKicker",
        "label": "Small chapter label",
        "defaultValue": "04 / PYAAR, MERE KAAMON MEIN BHI",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "boatsTitle",
        "label": "Heading: first line",
        "defaultValue": "Tumse pyaar hai.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "boatsTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "Mehsoos bhi karaunga.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "boatsIntro",
        "label": "A thought beneath the heading",
        "defaultValue": "Agli baar hum baat karein,\ntumhe suna aur samjha hua mehsoos ho.",
        "maxLength": 260,
        "multiline": true
      },
      {
        "key": "waterInitialResponse",
        "label": "Invitation to touch the water",
        "defaultValue": "Touch the water. A little closer, together.",
        "maxLength": 160,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "promise1Kicker",
        "label": "Promise 1: small label",
        "defaultValue": "01 / ROOM TO LISTEN",
        "maxLength": 65,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "promise1Title",
        "label": "Promise 1: title",
        "defaultValue": "Your whole story.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "promise2Kicker",
        "label": "Promise 2: small label",
        "defaultValue": "02 / GENTLER WORDS",
        "maxLength": 65,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "promise2Title",
        "label": "Promise 2: title",
        "defaultValue": "A breath before a reply.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "promise3Kicker",
        "label": "Promise 3: small label",
        "defaultValue": "03 / SHOWING UP",
        "maxLength": 65,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "promise3Title",
        "label": "Promise 3: title",
        "defaultValue": "Care you can count on.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "boatsScrollCue",
        "label": "The scroll invitation",
        "defaultValue": "Let’s take this gently. ↓",
        "maxLength": 100,
        "multiline": true,
        "secondary": true
      }
    ]
  },
  {
    "id": "reasons",
    "label": "The little things you love",
    "hint": "Each folded leaf holds one specific detail: their laugh, a habit, or something they do that matters to you.",
    "target": "#little-things-i-love",
    "fields": [
      {
        "key": "flowerProgressCount",
        "label": "Words after the opened-leaf count",
        "defaultValue": "little reasons, kept close.",
        "maxLength": 100,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "flowerProgressDone",
        "label": "After all three leaves are open",
        "defaultValue": "And one reason in every little thing…",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "flowerKicker",
        "label": "Small chapter label",
        "defaultValue": "05 / THE LITTLE THINGS I LOVE",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "flowerTitle",
        "label": "Heading: first line",
        "defaultValue": "There’s so much",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "flowerTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "to love about you.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "flowerIntro",
        "label": "A thought beneath the heading",
        "defaultValue": "I tucked a few little reasons here.\nOpen the folded leaves.",
        "maxLength": 260,
        "multiline": true
      },
      {
        "key": "reason1Label",
        "label": "Leaf 1: what you love",
        "defaultValue": "Your laugh",
        "maxLength": 55,
        "multiline": true
      },
      {
        "key": "reason1Title",
        "label": "Leaf 1: your first words",
        "defaultValue": "Tumhari hansi.",
        "maxLength": 75,
        "multiline": true
      },
      {
        "key": "reason1Note",
        "label": "Leaf 1: the little reason",
        "defaultValue": "It still makes\nmy day softer.",
        "maxLength": 120,
        "multiline": true
      },
      {
        "key": "reason2Label",
        "label": "Leaf 2: what you love",
        "defaultValue": "Your little ways",
        "maxLength": 55,
        "multiline": true
      },
      {
        "key": "reason2Title",
        "label": "Leaf 2: your first words",
        "defaultValue": "The way you care.",
        "maxLength": 75,
        "multiline": true
      },
      {
        "key": "reason2Note",
        "label": "Leaf 2: the little reason",
        "defaultValue": "Even in things\nyou think I don’t notice.",
        "maxLength": 120,
        "multiline": true
      },
      {
        "key": "reason3Label",
        "label": "Leaf 3: what you love",
        "defaultValue": "You, beside me",
        "maxLength": 55,
        "multiline": true
      },
      {
        "key": "reason3Title",
        "label": "Leaf 3: your first words",
        "defaultValue": "A day with you.",
        "maxLength": 75,
        "multiline": true
      },
      {
        "key": "reason3Note",
        "label": "Leaf 3: the little reason",
        "defaultValue": "Nothing special planned.\nStill my favourite kind.",
        "maxLength": 120,
        "multiline": true
      },
      {
        "key": "flowerUnfoldLabel",
        "label": "Leaf-opening instruction",
        "defaultValue": "unfold ↗",
        "maxLength": 35,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "flowerDedication",
        "label": "The dedication on the keepsake",
        "defaultValue": "A few reasons, kept close.\n{to} ♡",
        "maxLength": 160,
        "multiline": true
      },
      {
        "key": "flowerInitialProgress",
        "label": "Before the leaves open",
        "defaultValue": "Three little leaves. So much love.",
        "maxLength": 140,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "flowerLastIntro",
        "label": "The final reason: introduction",
        "defaultValue": "Aur sabse zyada…",
        "maxLength": 90,
        "multiline": true
      },
      {
        "key": "flowerLastWord",
        "label": "The final reason: emphasized words",
        "defaultValue": "tum.",
        "maxLength": 40,
        "multiline": true
      },
      {
        "key": "flowerLastNote",
        "label": "The final reason: your thought",
        "defaultValue": "Just you. As you are.",
        "maxLength": 120,
        "multiline": true
      }
    ]
  },
  {
    "id": "quiet",
    "label": "The things you miss saying",
    "hint": "Write three small thoughts you would normally share with them. An ordinary detail often says more than a grand declaration.",
    "target": "#what-stays",
    "fields": [
      {
        "key": "quietKicker",
        "label": "Small chapter label",
        "defaultValue": "06 / TUMSE KEHNE KA MANN HAI",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "quietTitle",
        "label": "Heading: first line",
        "defaultValue": "I still want to",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "quietTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "tell you everything.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "quietAddress",
        "label": "Who these thoughts are for",
        "defaultValue": "To {to}, with love",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "quietThought1",
        "label": "The unsent thought 1",
        "defaultValue": "Aaj bhi koi chhoti si khushi milti hai,\ntoh sabse pehle tum yaad aate ho.",
        "maxLength": 350,
        "multiline": true
      },
      {
        "key": "quietThought2",
        "label": "The unsent thought 2",
        "defaultValue": "I miss telling you everything.\nAur tumhari har baat sunna bhi.",
        "maxLength": 350,
        "multiline": true
      },
      {
        "key": "quietThought3",
        "label": "The unsent thought 3",
        "defaultValue": "Bas… tumse baat karne ka mann hai.",
        "maxLength": 350,
        "multiline": true
      },
      {
        "key": "chimeActionLabel",
        "label": "Little-heart chime button",
        "defaultValue": "Give the little heart a gentle breeze",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "marginStampLabel",
        "label": "Background postmark: upper words",
        "defaultValue": "KEPT WITH LOVE",
        "maxLength": 20,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "marginStampNote",
        "label": "Background postmark: lower words",
        "defaultValue": "still us.",
        "maxLength": 22,
        "multiline": true,
        "secondary": true
      }
    ]
  },
  {
    "id": "keepsake",
    "label": "The photograph still missing",
    "hint": "The album has one empty space. Tell them what ordinary day you would love to share again, without putting a deadline on it.",
    "target": "#our-next-picture",
    "fields": [
      {
        "key": "keepsakeOpenedHint",
        "label": "Once the album is open",
        "defaultValue": "Three memories. And room for one more.",
        "maxLength": 180,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeKicker",
        "label": "Small chapter label",
        "defaultValue": "07 / ONE PICTURE STILL MISSING",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeTitle",
        "label": "Heading: first line",
        "defaultValue": "Of all the pictures \nwe’ve kept,",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "keepsakeTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "there’s one I still wish for.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "keepsakeIntro",
        "label": "Why you left one space",
        "defaultValue": "I left a little space.\nFor another day with you.",
        "maxLength": 220,
        "multiline": true
      },
      {
        "key": "keepsakeNumber1",
        "label": "Photo 1: small keepsake label",
        "defaultValue": "01 / kept close",
        "maxLength": 50,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeNumber2",
        "label": "Photo 2: small keepsake label",
        "defaultValue": "02 / still here",
        "maxLength": 50,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeNumber3",
        "label": "Photo 3: small keepsake label",
        "defaultValue": "03 / always ours",
        "maxLength": 50,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeNumber4",
        "label": "Photo 4: small keepsake label",
        "defaultValue": "04 / room for us",
        "maxLength": 50,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "nextPictureTitle",
        "label": "Title on the empty photograph",
        "defaultValue": "Our next one.",
        "maxLength": 70,
        "multiline": true
      },
      {
        "key": "nextPictureNote",
        "label": "What you hope to share",
        "defaultValue": "Ek aur tasveer.\nTumhare saath.",
        "maxLength": 170,
        "multiline": true
      },
      {
        "key": "nextPictureCaption",
        "label": "Caption under that wish",
        "defaultValue": "No date. Just a wish.",
        "maxLength": 150,
        "multiline": true
      },
      {
        "key": "keepsakePullLabel",
        "label": "Album-opening invitation",
        "defaultValue": "Unfold our little story",
        "maxLength": 80,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeInitialHint",
        "label": "Before the album opens",
        "defaultValue": "Pull the little corner. I kept one space for us.",
        "maxLength": 180,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "keepsakeWishFirst",
        "label": "Your wish: first thought",
        "defaultValue": "I don’t just want\nanother photograph.",
        "maxLength": 200,
        "multiline": true
      },
      {
        "key": "keepsakeWishSecond",
        "label": "Your wish: second thought",
        "defaultValue": "I want more ordinary days",
        "maxLength": 200,
        "multiline": true
      },
      {
        "key": "keepsakeWishAccent",
        "label": "Your wish: emphasized ending",
        "defaultValue": "with you.",
        "maxLength": 90,
        "multiline": true
      },
      {
        "key": "keepsakeWishLast",
        "label": "The last line of your wish",
        "defaultValue": "Phir se. Thoda aur pyaar se.",
        "maxLength": 160,
        "multiline": true
      }
    ]
  },
  {
    "id": "fireflies",
    "label": "A little light for them",
    "hint": "The lights form a heart around their name. Write the thought you want that small surprise to carry.",
    "target": "#a-light-for-you",
    "fields": [
      {
        "key": "jarOpenHint",
        "label": "After the cork lifts",
        "defaultValue": "A little light. A lot of love.",
        "maxLength": 130,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "jarFlyingMessage",
        "label": "As the lights leave the jar",
        "defaultValue": "Watch where all this love goes…",
        "maxLength": 170,
        "multiline": true
      },
      {
        "key": "jarRevealedMessage",
        "label": "When their name appears",
        "defaultValue": "Mere dil mein tum the. Tum ho.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "jarFullName",
        "label": "Dedication for a long name",
        "defaultValue": "With all my love, for {to}.",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "jarKicker",
        "label": "Small chapter label",
        "defaultValue": "08 / A LITTLE LIGHT, WITH YOUR NAME ON IT",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "jarTitle",
        "label": "Heading: first line",
        "defaultValue": "Mere dil mein,",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "jarTitleAccent",
        "label": "Heading: emphasized line",
        "defaultValue": "tum.",
        "maxLength": 100,
        "multiline": true
      },
      {
        "key": "jarIntro",
        "label": "The thought beneath the heading",
        "defaultValue": "Even on the difficult days,\nthere is so much love for you.",
        "maxLength": 230,
        "multiline": true
      },
      {
        "key": "jarHeartNote",
        "label": "The line beneath their name",
        "defaultValue": "Always a little more love for you.",
        "maxLength": 140,
        "multiline": true
      },
      {
        "key": "jarInitialHint",
        "label": "Before they lift the cork",
        "defaultValue": "Lift the little cork ↗",
        "maxLength": 90,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "jarActionLabel",
        "label": "Jar-opening button description",
        "defaultValue": "Lift the little cork",
        "maxLength": 90,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "jarInitialMessage",
        "label": "The thought before the surprise",
        "defaultValue": "I kept something for you.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "jarOpeningAction",
        "label": "Jar-opening announcement",
        "defaultValue": "The jar is open. A heart of light is forming for you.",
        "maxLength": 150,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "jarRevealedAction",
        "label": "Name-reveal announcement",
        "defaultValue": "The jar is open. A heart of light holds {to}.",
        "maxLength": 180,
        "multiline": true,
        "secondary": true
      }
    ]
  },
  {
    "id": "closing",
    "label": "Room for their answer",
    "hint": "End with warmth and respect for their pace. Both responses should feel safe to choose.",
    "target": "#one-more-moment",
    "core": "closing",
    "fields": [
      {
        "key": "choiceTalkResponse",
        "label": "Your reply if they want to talk",
        "defaultValue": "Dil se. I’ll start by listening. I want to understand you, and make our next conversation a kinder one.",
        "maxLength": 550,
        "multiline": true,
        "hint": "Promise something you can do. Let their choice be enough for now."
      },
      {
        "key": "choiceSpaceResponse",
        "label": "Your reply if they need time",
        "defaultValue": "I understand. Take the time you need. My care for you doesn’t come with a deadline.",
        "maxLength": 550,
        "multiline": true,
        "hint": "Reassure them that they can take their time without guilt."
      },
      {
        "key": "choiceTalkLastLine",
        "label": "Last handwritten line after choosing to talk",
        "defaultValue": "Ek baat. Phir ek nayi shuruaat.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "choiceSpaceLastLine",
        "label": "Last handwritten line after choosing time",
        "defaultValue": "Pyaar bhi. Tumhare waqt ki izzat bhi.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "closingKicker",
        "label": "Small closing label",
        "defaultValue": "09 / STILL YOU. STILL LOVE.",
        "maxLength": 85,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "closingSignature",
        "label": "Your closing sign-off",
        "defaultValue": "Tumse, ab bhi utna hi pyaar.\n{from}",
        "maxLength": 200,
        "multiline": true
      },
      {
        "key": "choiceTalkLabel",
        "label": "Choice: ready to talk",
        "defaultValue": "Let’s talk, you and me",
        "maxLength": 75,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "choiceSpaceLabel",
        "label": "Choice: needs time",
        "defaultValue": "I need a little time",
        "maxLength": 75,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "closingLastLine",
        "label": "Your last handwritten line",
        "defaultValue": "Ek dil se sorry. Aur bahut saara pyaar.",
        "maxLength": 180,
        "multiline": true
      },
      {
        "key": "backToBeginningLabel",
        "label": "Back-to-top link",
        "defaultValue": "Back to the beginning ↑",
        "maxLength": 75,
        "multiline": true,
        "secondary": true
      },
      {
        "key": "soundOnLabel",
        "label": "Sound control: music playing",
        "defaultValue": "Sound on",
        "maxLength": 35,
        "multiline": false,
        "secondary": true
      },
      {
        "key": "soundOffLabel",
        "label": "Sound control: music paused",
        "defaultValue": "Sound off",
        "maxLength": 35,
        "multiline": false,
        "secondary": true
      }
    ]
  }
];});
