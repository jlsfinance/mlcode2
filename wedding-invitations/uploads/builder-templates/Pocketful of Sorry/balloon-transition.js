(function () {
  'use strict';

  var sequence = 0;
  var colours = ['#e8a3b1', '#efbec8', '#e8b295', '#c9a56a', '#fff1d5', '#d8879e'];

  function artwork(id) {
    return '<svg class="pf-bt-balloon" viewBox="0 0 320 430" fill="none" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="' + id + '-foil" cx=".3" cy=".24" r=".86"><stop stop-color="#fff5f5"/><stop offset=".2" stop-color="#f9d6df"/><stop offset=".49" stop-color="#ecb2c4"/><stop offset=".79" stop-color="#d98fa9"/><stop offset=".93" stop-color="#f1bed0"/><stop offset="1" stop-color="#f9d8e1"/></radialGradient>' +
        '<linearGradient id="' + id + '-light" x1="52" y1="50" x2="112" y2="137" gradientUnits="userSpaceOnUse"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="' + id + '-string" x1="160" y1="276" x2="155" y2="421" gradientUnits="userSpaceOnUse"><stop stop-color="#dba3b0"/><stop offset=".6" stop-color="#e2bcae"/><stop offset="1" stop-color="#c89b85" stop-opacity=".28"/></linearGradient>' +
      '</defs>' +
      '<g class="pf-bt-string"><path d="M160 283C150 312 188 321 170 345C150 372 171 384 155 417" stroke="url(#' + id + '-string)" stroke-width="1.45" stroke-linecap="round"/>' +
        '<path d="M158 285C136 269 130 291 157 290C183 273 189 297 164 291M158 291C153 300 146 303 148 314M163 291C169 300 177 301 175 307" stroke="#d99cac" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M160 268L153 283Q160 287 168 283Z" fill="#d996af"/><path d="M158 275L157 282" stroke="#fce6eb" stroke-width="1.2"/>' +
      '</g>' +
      '<g class="pf-bt-body">' +
        '<path d="M160 272C134 254 24 189 24 94C24 33 93 9 134 46L160 75L186 46C227 9 296 33 296 94C296 189 186 254 160 272Z" fill="url(#' + id + '-foil)" stroke="#cd8ca5" stroke-opacity=".65" stroke-width="1"/>' +
        '<path d="M160 263C127 238 34 177 34 95C34 44 92 23 127 57L160 93L193 57C228 23 286 44 286 95C286 177 193 238 160 263Z" stroke="#fff5f7" stroke-opacity=".54" stroke-width="1.8"/>' +
        '<path d="M52 105C45 61 82 40 110 58" stroke="url(#' + id + '-light)" stroke-width="22" stroke-linecap="round"/>' +
        '<path d="M230 54C251 55 269 71 270 95" stroke="#fff5f7" stroke-opacity=".76" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M264 121L261 130" stroke="#fff6f7" stroke-opacity=".54" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M172 250C219 209 252 173 266 145" stroke="#ffe3ec" stroke-opacity=".58" stroke-width="3" stroke-linecap="round"/>' +
        '<path class="pf-bt-creases" d="M160 263C144 224 118 171 90 154M160 263C160 218 175 174 189 150M160 263C196 215 220 192 249 184M155 243C131 212 106 197 68 188M163 231C154 187 143 160 127 141" stroke="#bc7894" stroke-opacity=".47" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M160 263L156 251M153 258L146 249M166 258L173 248M43 144L49 141M52 163L57 159M64 183L70 177M249 184L243 179M268 152L262 149" stroke="#ffe2e9" stroke-width="1.2" stroke-linecap="round"/>' +
        '<g class="pf-bt-gleam" fill="#fff7f5"><path d="M78 65L81 75L91 78L81 81L78 91L75 81L65 78L75 75Z"/><circle cx="93" cy="67" r="2"/></g>' +
      '</g>' +
      '<g class="pf-bt-air" stroke="#d9a3b4" stroke-width="1.4" stroke-linecap="round"><path d="M130 334Q124 314 151 293"/><path d="M182 337Q196 316 168 295"/><path d="M158 348Q174 327 160 305"/></g>' +
    '</svg>';
  }

  function confetti(layer) {
    var field = layer.querySelector('.pf-bt-confetti');
    var width = layer.clientWidth || window.innerWidth;
    var height = layer.clientHeight || window.innerHeight;
    for (var i = 0; i < 40; i += 1) {
      var piece = document.createElement('span');
      var angle = (i / 40) * Math.PI * 2 + (Math.random() - .5) * .16;
      var reach = .58 + Math.random() * .42;
      var x = Math.cos(angle) * Math.min(width * .6, 530) * reach;
      var y = Math.sin(angle) * Math.min(height * .32, 265) * reach;
      var colour = colours[i % colours.length];
      piece.className = 'pf-bt-piece';
      piece.style.setProperty('--bt-x', x.toFixed(1) + 'px');
      piece.style.setProperty('--bt-y', y.toFixed(1) + 'px');
      piece.style.setProperty('--bt-end-x', (x * 1.27 + (Math.random() - .5) * 70).toFixed(1) + 'px');
      piece.style.setProperty('--bt-end-y', (y + Math.min(height * .58, 460)).toFixed(1) + 'px');
      piece.style.setProperty('--bt-turn', (180 + Math.random() * 500).toFixed(1) + 'deg');
      piece.style.setProperty('--bt-angle', (angle * 180 / Math.PI + 90).toFixed(1) + 'deg');
      piece.style.setProperty('--bt-duration', (1.68 + Math.random() * .29).toFixed(2) + 's');
      piece.style.setProperty('--bt-delay', (Math.random() * .07).toFixed(2) + 's');
      piece.style.setProperty('--bt-size', (i % 5 === 0 ? 14 : 18 + Math.random() * 8).toFixed(1) + 'px');
      if (i % 5 === 0) {
        piece.classList.add('is-glint');
        piece.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 0L14 8L22 11L14 14L11 22L8 14L0 11L8 8Z" fill="' + colour + '"/></svg>';
      } else {
        piece.innerHTML = '<svg viewBox="0 0 24 72" fill="none" aria-hidden="true"><path d="M6 1C34 18-10 26 13 44C31 58 3 61 9 71L16 69C9 59 40 56 20 40C0 25 39 15 13 0Z" fill="' + colour + '"/><path d="M8 2C31 18-8 27 15 44C30 56 5 62 11 69" stroke="#fff8ee" stroke-opacity=".65" stroke-width="1.1"/></svg>';
      }
      field.appendChild(piece);
    }
  }

  window.PocketfulBalloonTransition = {
    start: function (options) {
      var overlay = options.overlay;
      var timers = [];
      var cancelled = false;
      var completed = false;
      var layer = document.createElement('div');
      var id = 'pf-bt-' + (++sequence);
      layer.className = 'pf-balloon-transition';
      layer.setAttribute('aria-hidden', 'true');
      overlay.classList.add('pf-celebration-started');
      layer.innerHTML = '<div class="pf-bt-halo"></div>' +
        '<div class="pf-bt-balloon-wrap">' + artwork(id) + '</div>' +
        '<div class="pf-bt-burst"><i></i><i></i><i></i></div>' +
        '<div class="pf-bt-confetti"></div>' +
        '<div class="pf-bt-captions"><p class="pf-bt-inflate-caption" data-story="balloonInflateCaption">A little more love,<br>coming your way.</p><p class="pf-bt-pop-caption" data-story="balloonPopCaption">A little celebration.<br>Just for you.</p></div>';
      overlay.appendChild(layer);
      if (window.ApologyExperience?.bindStory) window.ApologyExperience.bindStory(layer);
      confetti(layer);

      function later(callback, delay) {
        timers.push(window.setTimeout(function () {
          if (!cancelled) callback();
        }, delay));
      }

      later(function () { layer.classList.add('is-popped'); }, 3850);
      later(function () {
        if (completed) return;
        completed = true;
        if (typeof options.complete === 'function') options.complete();
      }, 5950);

      return function cleanup(keepFrame) {
        if (cancelled) return;
        cancelled = true;
        timers.forEach(function (timer) { window.clearTimeout(timer); });
        timers.length = 0;
        if (!keepFrame) layer.remove();
      };
    }
  };
})();
