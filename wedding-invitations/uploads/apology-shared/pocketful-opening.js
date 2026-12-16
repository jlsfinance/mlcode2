(function () {
  'use strict';
  if (!window.ApologyOpenings) return;
  window.ApologyOpenings.register('pocketful-of-sorry', {
    theme: 'pocketful',
    mainPageFilm: '[data-opening-film]',
    celebration: function (context) {
      return window.PocketfulBalloonTransition && window.PocketfulBalloonTransition.start(context);
    },
    title: 'A little something, just for you.',
    eyebrow: 'SPECIAL DELIVERY',
    instruction: 'Pull the ribbon to the right',
    actionLabel: 'Pull the ribbon on the parcel',
    filmTitle: 'Some things are better said softly.',
    filmSubtitle: 'A little less pride. A lot more heart.',
    poster: '/wedding-invitations/uploads/apology-assets/pocketful/hero.webp',
    film: '/wedding-invitations/uploads/apology-assets/pocketful/opening.mp4',
    markup: `<div class="pf-world" aria-hidden="true">
      <div class="pf-halo"></div>
      <span class="pf-handnote">a small parcel. a very big feeling.</span>
      <div class="pf-parcel">
        <div class="pf-sheet pf-sheet-one"></div>
        <div class="pf-sheet pf-sheet-two"></div>
        <div class="pf-envelope-back"></div>
        <div class="pf-card">
          <img src="/wedding-invitations/uploads/apology-assets/pocketful/hero.webp" alt="" width="1672" height="941" draggable="false" data-ea-required-art>
          <span class="pf-card-caption" data-story="parcelCaption">a pocketful of sorry</span>
          <span class="pf-corner pf-corner-tl"></span><span class="pf-corner pf-corner-tr"></span>
          <span class="pf-corner pf-corner-bl"></span><span class="pf-corner pf-corner-br"></span>
        </div>
        <div class="pf-envelope-wings"><span></span><span></span></div>
        <div class="pf-envelope-pocket"><span class="pf-pocket-stitch"></span><span class="pf-pocket-word">with a softer heart</span></div>
        <div class="pf-ribbon pf-ribbon-vertical">
          <svg class="pf-satin" viewBox="0 0 96 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs><linearGradient id="pf-satin-v" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#b77868"/><stop offset=".2" stop-color="#e4b29f"/><stop offset=".43" stop-color="#f4d4c1"/><stop offset=".7" stop-color="#dda48f"/><stop offset="1" stop-color="#ad705d"/></linearGradient></defs>
            <path d="M31 0C16 48 60 74 51 121C43 160 18 184 30 222C39 250 72 273 57 320L89 320C101 270 69 247 61 218C52 183 78 158 82 122C89 70 46 45 62 0Z" fill="url(#pf-satin-v)"/>
            <path d="M35 2C21 48 64 76 55 122C47 160 22 184 34 221C43 250 75 274 62 317" fill="none" stroke="#fff0de" stroke-opacity=".6" stroke-width="1.4"/>
            <path d="M58 2C43 47 87 70 78 122C74 159 48 184 57 220C65 249 97 272 85 318" fill="none" stroke="#a96c5c" stroke-opacity=".4" stroke-width="1.2"/>
            <path d="M43 2C28 48 71 75 62 122C54 161 29 183 41 221C50 251 81 276 69 317" fill="none" stroke="#fff4e3" stroke-opacity=".22" stroke-width="7"/>
          </svg>
        </div>
        <div class="pf-ribbon pf-ribbon-horizontal">
          <svg class="pf-satin" viewBox="0 0 500 84" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs><linearGradient id="pf-satin-h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b77865"/><stop offset=".18" stop-color="#e9bda8"/><stop offset=".4" stop-color="#f4d4bd"/><stop offset=".65" stop-color="#dba28b"/><stop offset=".88" stop-color="#b97c67"/><stop offset="1" stop-color="#d59c83"/></linearGradient></defs>
            <path d="M0 22C58 16 90 52 154 29C216 8 252 3 304 20C370 42 425 29 500 5L500 34C427 60 368 73 304 50C250 31 217 38 154 58C87 83 56 45 0 52Z" fill="url(#pf-satin-h)"/>
            <path d="M2 26C58 20 90 56 155 33C216 12 252 7 305 24C370 46 425 33 498 10" fill="none" stroke="#fff0d9" stroke-opacity=".72" stroke-width="1.4"/>
            <path d="M2 48C57 41 89 78 153 54C217 34 251 27 304 46C368 69 425 56 498 31" fill="none" stroke="#a96d59" stroke-opacity=".48" stroke-width="1.2"/>
            <path d="M2 34C57 29 91 66 154 42C217 21 252 17 304 34C368 56 426 43 498 20" fill="none" stroke="#fff1dd" stroke-opacity=".3" stroke-width="8"/>
          </svg>
        </div>
        <div class="pf-bow">
          <span class="pf-tail pf-tail-left">
            <svg class="pf-satin" viewBox="0 0 68 112" aria-hidden="true" focusable="false">
              <defs><linearGradient id="pf-satin-tail-l" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#a66b55"/><stop offset=".28" stop-color="#e2ad92"/><stop offset=".58" stop-color="#f4d2b7"/><stop offset=".83" stop-color="#d49a7f"/><stop offset="1" stop-color="#b67a60"/></linearGradient><linearGradient id="pf-satin-curl-l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ba8068"/><stop offset="1" stop-color="#edc5a6"/></linearGradient></defs>
              <path d="M29 0L57 5C48 27 17 43 21 60C24 75 43 76 55 83L46 107C26 104 0 94 3 71C7 43 33 26 29 0Z" fill="url(#pf-satin-tail-l)"/>
              <path d="M33 4C35 29 11 45 8 71C5 91 28 99 44 103" fill="none" stroke="#ffe5cd" stroke-opacity=".7" stroke-width="1.3"/>
              <path d="M19 81C28 87 41 84 55 83L46 107C37 103 29 94 19 81Z" fill="url(#pf-satin-curl-l)"/>
              <path d="M19 81C29 87 42 83 55 83" fill="none" stroke="#fff0d7" stroke-opacity=".68" stroke-width="1.2"/>
            </svg>
          </span>
          <span class="pf-tail pf-tail-right">
            <svg class="pf-satin" viewBox="0 0 68 112" aria-hidden="true" focusable="false">
              <defs><linearGradient id="pf-satin-tail-r" x1="0" y1="0" x2="1" y2=".15"><stop stop-color="#b47a62"/><stop offset=".32" stop-color="#e3ad91"/><stop offset=".63" stop-color="#f5d3b7"/><stop offset="1" stop-color="#b7785f"/></linearGradient><linearGradient id="pf-satin-curl-r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a97159"/><stop offset="1" stop-color="#e8bd9e"/></linearGradient></defs>
              <path d="M7 0L35 0C28 27 67 36 62 62C59 80 35 87 41 103L18 109C9 83 31 70 34 56C39 37 4 24 7 0Z" fill="url(#pf-satin-tail-r)"/>
              <path d="M31 4C27 28 64 39 58 62C54 82 33 89 37 101" fill="none" stroke="#ffecd4" stroke-opacity=".8" stroke-width="1.4"/>
              <path d="M22 80C19 94 33 99 41 103L18 109C14 98 17 87 22 80Z" fill="url(#pf-satin-curl-r)"/>
              <path d="M22 80C19 94 33 99 41 103" fill="none" stroke="#ffe5ca" stroke-opacity=".65" stroke-width="1.2"/>
            </svg>
          </span>
          <span class="pf-loop pf-loop-left"></span><span class="pf-loop pf-loop-right"></span>
          <span class="pf-bow-knot"></span>
        </div>
        <div class="pf-tag-thread"></div>
        <div class="pf-tag"><span class="pf-tag-hole"></span><span>for you</span><i>♡</i></div>
        <div class="pf-wax"><span>♡</span><i></i></div>
        <button class="pf-ribbon-pull" data-opening-trigger type="button" aria-label="Pull the ribbon to the right, or press Enter to open"></button>
        <div class="pf-pull-guide" aria-hidden="true">
          <span class="pf-touch-cue"><i></i></span>
          <svg class="pf-pull-arrow" viewBox="0 0 112 32" fill="none"><path d="M3 24C32 5 59 5 99 12" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round"/><path d="m88 3 15 10-16 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span class="pf-pull-words" data-story="parcelPullLabel">Pull gently</span>
        </div>
        <svg class="pf-botanical pf-botanical-top" viewBox="0 0 95 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 110C40 84 40 49 79 10" stroke="currentColor" stroke-width="1.5"/><path d="M28 88C6 84 3 71 7 63C22 66 33 73 28 88ZM37 68C59 76 66 68 69 59C55 51 42 58 37 68ZM46 50C24 45 28 33 31 28C45 31 49 39 46 50ZM61 30C79 36 87 27 87 19C75 17 65 22 61 30Z" fill="currentColor"/><circle cx="17" cy="45" r="4" fill="#bb8568"/><circle cx="71" cy="85" r="3" fill="#bb8568"/></svg>
        <svg class="pf-botanical pf-botanical-bottom" viewBox="0 0 95 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 110C40 84 40 49 79 10" stroke="currentColor" stroke-width="1.5"/><path d="M28 88C6 84 3 71 7 63C22 66 33 73 28 88ZM37 68C59 76 66 68 69 59C55 51 42 58 37 68ZM46 50C24 45 28 33 31 28C45 31 49 39 46 50ZM61 30C79 36 87 27 87 19C75 17 65 22 61 30Z" fill="currentColor"/><circle cx="17" cy="45" r="4" fill="#bb8568"/><circle cx="71" cy="85" r="3" fill="#bb8568"/></svg>
      </div>
      <div class="pf-flourish">
        <i style="--vx:-200px;--vy:-175px;--vr:-110deg;--d:0s"></i><i style="--vx:185px;--vy:-165px;--vr:150deg;--d:.04s"></i>
        <i style="--vx:-245px;--vy:-65px;--vr:-190deg;--d:.03s"></i><i style="--vx:240px;--vy:-40px;--vr:210deg;--d:.08s"></i>
        <i style="--vx:-150px;--vy:90px;--vr:-80deg;--d:.06s"></i><i style="--vx:140px;--vy:135px;--vr:120deg;--d:.02s"></i>
        <i style="--vx:-70px;--vy:-215px;--vr:190deg;--d:.08s"></i><i style="--vx:85px;--vy:-220px;--vr:-150deg;--d:.05s"></i>
        <i style="--vx:-235px;--vy:90px;--vr:190deg;--d:.09s"></i><i style="--vx:225px;--vy:80px;--vr:-150deg;--d:.04s"></i>
        <i style="--vx:-10px;--vy:-240px;--vr:-80deg;--d:.07s"></i><i style="--vx:30px;--vy:155px;--vr:200deg;--d:.1s"></i>
      </div>
    </div>`
  });
})();
