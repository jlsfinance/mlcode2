(function () {
  'use strict';
  var defaults = {
    from: 'Rohan', to: 'Aanya',
    headline: 'Thoda sa sorry. Bahut saara pyaar.',
    message: 'Jo maine kaha, usse tumhe hurt hua. Aur uske liye main dil se sorry hoon. Mujhe dheere bolna chahiye tha, aur zyada sunna chahiye tha. Tumhari feelings mere liye important hain. Main samajhna chahta hoon, jab tum ready ho.',
    promises: [
      'Pehle tumhari poori baat sununga. Reply dene ke liye nahi, samajhne ke liye.',
      'Galti meri ho toh sorry ko kal tak nahi chhodunga. I can choose kindness, even when we disagree.',
      'Tumhe space chahiye toh dunga. Aur jab hum baat karein, main sach mein present rahunga.'
    ],
    closing: "You don't have to feel okay right away. Main yahin hoon. Jab tum ready ho, let's find our way back to a softer conversation.",
    photos: [
      { src: '/wedding-invitations/uploads/apology-assets/pocketful/memory-chai.webp', caption: 'Chai, with a side of you.' },
      { src: '/wedding-invitations/uploads/apology-assets/archive/detail.webp', caption: 'Nowhere to be. Just us.' },
      { src: '/wedding-invitations/uploads/apology-assets/pocketful/memory-evening.webp', caption: 'Those evenings we never wanted to end.' },
      { src: '/wedding-invitations/uploads/apology-assets/rain/detail.webp', caption: 'Room for so much more.' }
    ]
  };
  window.AP_DEFAULTS = defaults;
  window.AP_TEMPLATE_ID = 'pocketful-of-sorry';
  var cfg = window.ApologyExperience ? window.ApologyExperience.init(defaults, window.AP_TEMPLATE_ID) : defaults;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var memory = document.getElementById('memory-section');
  function updateConfig(config) {
    cfg = config || defaults;
    if (memory) memory.hidden = Array.isArray(cfg.photos) && cfg.photos.length === 0;
    document.title = window.ApologyExperience?.copy ? window.ApologyExperience.copy('pageTitle', 'A pocketful of sorry, for ' + (cfg.to || 'you')) : 'A pocketful of sorry, for ' + (cfg.to || 'you');
  }
  updateConfig(cfg);
  document.addEventListener('apology:config', function (event) { updateConfig(event.detail); });

  if ('IntersectionObserver' in window && !reduce.matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('entered');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(function (node) { revealObserver.observe(node); });
  }
})();
