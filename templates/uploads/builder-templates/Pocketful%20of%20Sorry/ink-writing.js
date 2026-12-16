/* Real text stays accessible. Only its visual ink is written, without reflow. */
(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var preview = new URLSearchParams(location.search).has('cardPreview');
  var records = new Map(), queue = [], active = null, frame = 0, penCount = 0, nextPen = 0;
  // Opt in only where the host page pauses writing during a native scroll.
  // Other templates never call this API and keep their existing timing.
  var scrollPaused = false, scrollPausedAt = 0;
  // Every silhouette shares the same 3,65 nib anchor, so glyph tracking stays exact.
  var penStyles = [
    {
      name: 'sage-fountain',
      art: '<defs><linearGradient id="ink-metal-PEN_ID" x2="1" y2="1"><stop stop-color="#fff2b7"/><stop offset=".45" stop-color="#c79448"/><stop offset="1" stop-color="#795331"/></linearGradient></defs>' +
        '<path d="M9 49 28 10Q35-4 42 3Q47 7 39 21L19 55Z" fill="#476154" stroke="#293f35" stroke-width="1.3"/><path d="m13 48 9-18 10 5-10 18Z" fill="#8da892" opacity=".68"/>' +
        '<path d="m10 46 12 7-4 7L3 65l3-15Z" fill="url(#ink-metal-PEN_ID)" stroke="#906531"/><path d="m3 65 10-13m-2 4 3 2" stroke="#674524" fill="none"/><circle cx="13" cy="52" r="1" fill="#765432"/>' +
        '<path d="m25 18 6-12q5-8 9-4" stroke="#efd9a2" stroke-width="2" fill="none"/><path d="m10 45 14 8" stroke="#f9deb1" stroke-width="3"/>'
    },
    {
      name: 'feather-quill',
      art: '<defs><linearGradient id="ink-feather-PEN_ID" x1="0" x2="1" y2=".6"><stop stop-color="#d4b39e"/><stop offset=".42" stop-color="#fff9e9"/><stop offset="1" stop-color="#e7c8bf"/></linearGradient></defs>' +
        '<path d="M15 48C7 38 13 25 24 16l1 7 3-11L43 2c-1 9-2 20-8 28l-7 1 5 2c-5 8-11 13-18 15Z" fill="url(#ink-feather-PEN_ID)" stroke="#b79683" stroke-width=".9"/>' +
        '<path d="M3 65C11 52 22 25 40 7" stroke="#a78669" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M14 44 14 34m4 2-1-10m6 3 1-10m2 5 3-11m-7 22 9-2m-12 9 7-1m3-16 8-1" stroke="#c9a994" stroke-width=".8" fill="none"/>' +
        '<path d="m3 65 5-6-2-2Z" fill="#9b7456"/><path d="m15 47 6-1m-5 4 3-1" stroke="#e2b676" stroke-width="1.8" stroke-linecap="round"/>'
    },
    {
      name: 'rose-dip',
      art: '<defs><linearGradient id="ink-rose-PEN_ID" x2="1" y2=".4"><stop stop-color="#b57979"/><stop offset=".35" stop-color="#ffe0cf"/><stop offset=".62" stop-color="#cd9685"/><stop offset="1" stop-color="#915a56"/></linearGradient></defs>' +
        '<path d="M12 47C18 34 27 10 35 3c2-2 5-1 5 2-1 12-15 29-21 45Z" fill="#b36d76" stroke="#814958" stroke-width="1"/><path d="M16 43 36 7" stroke="#f2b3bd" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="m11 45 9 4-3 7L3 65l5-17Z" fill="url(#ink-rose-PEN_ID)" stroke="#976758" stroke-width=".9"/><path d="m3 65 10-15m-5 7 6-2m-3-4 5 2" stroke="#976758" stroke-width=".7" fill="none"/><circle cx="13" cy="50" r="1.3" fill="#9d5f61"/>' +
        '<path d="m12 44 9 4m-8-7 10 4" stroke="#f5c8ac" stroke-width="2.2"/><ellipse cx="37.5" cy="4.5" rx="2" ry="2.4" transform="rotate(27 37.5 4.5)" fill="#efb79b"/>'
    },
    {
      name: 'midnight-fountain',
      art: '<defs><linearGradient id="ink-blue-PEN_ID" x1="0" x2="1" y2=".35"><stop stop-color="#101f41"/><stop offset=".38" stop-color="#657dad"/><stop offset=".55" stop-color="#294578"/><stop offset="1" stop-color="#142344"/></linearGradient></defs>' +
        '<path d="m10 45 19-35 6-7 8 4-2 9-20 36Z" fill="url(#ink-blue-PEN_ID)" stroke="#172744" stroke-width="1.1"/><path d="m29 10 12 6m-31 29 11 7" stroke="#e6c779" stroke-width="2.5"/>' +
        '<path d="m32 11-9 16" stroke="#f9dd91" stroke-width="2.5" stroke-linecap="round"/><path d="m15 44 10-18" stroke="#92a8cb" stroke-width="1" opacity=".8"/>' +
        '<path d="m11 46 10 6-7 9L3 65l3-12Z" fill="#d6b062" stroke="#957743" stroke-width=".85"/><path d="m3 65 11-12m-5 4 6 1" stroke="#755b36" stroke-width=".8" fill="none"/><circle cx="14" cy="53" r="1.2" fill="#6a583a"/><path d="m8 54 4-4 5 3" stroke="#fff2c3" stroke-width="1" fill="none"/>'
    },
    {
      name: 'crystal-dip',
      art: '<defs><linearGradient id="ink-glass-PEN_ID" x2="1" y2=".3"><stop stop-color="#d2f7fa"/><stop offset=".28" stop-color="#efffff"/><stop offset=".48" stop-color="#84b8c8"/><stop offset=".66" stop-color="#d7c9ee"/><stop offset="1" stop-color="#8da9ca"/></linearGradient></defs>' +
        '<path d="M13 45c5-10 7-11 11-20s6-18 11-23c3-3 9 0 8 4-1 8-7 12-12 23S23 45 19 49Z" fill="url(#ink-glass-PEN_ID)" stroke="#759baa" stroke-width=".8"/>' +
        '<path d="m13 45 6 4-5 8L3 65l5-13Z" fill="url(#ink-glass-PEN_ID)" stroke="#759baa" stroke-width=".8"/><path d="m3 65 12-17m-6 10 9-9m-10 8 5-11" stroke="#79a5b2" stroke-width=".7"/>' +
        '<path d="M16 43c-2-6 11-5 9-11s10-5 9-11 8-6 7-13" stroke="#fff" stroke-width="1.8" fill="none" opacity=".93"/><path d="M17 44c6-4 1-10 8-14s2-11 8-15" stroke="#a499cf" stroke-width="1.1" fill="none"/><circle cx="37" cy="6" r="2" fill="#fff" opacity=".85"/>'
    }
  ];
  function dressPen(record) {
    var style = penStyles[nextPen];
    nextPen = (nextPen + 1) % penStyles.length;
    record.pen.dataset.penStyle = style.name;
    record.pen.innerHTML = '<svg viewBox="0 0 46 68" aria-hidden="true">' + style.art.replace(/PEN_ID/g, String(++penCount)) + '</svg><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
  }
  function punctuationPause(word) {
    if (/[.!?…]["'”’)]?$/.test(word)) return 3;
    if (/[,;:]["'”’)]?$/.test(word)) return 1.5;
    return 0;
  }
  function writingDuration(units) {
    // Keep long personal notes just as unhurried as short ones; no fast upper cap.
    return Math.max(2800, units * 90);
  }
  function blocked() { return document.hidden || document.documentElement.classList.contains('ap-opening-active'); }
  function canWrite(record) {
    return record.visible && !record.el.closest('[hidden],[inert]') && !blocked();
  }
  function restore(el) {
    var visual = el.querySelector(':scope > .ink-visual');
    if (!visual) return;
    visual.querySelectorAll('.ink-word').forEach(function (word) { word.replaceWith(document.createTextNode(word.textContent)); });
    el.replaceChildren.apply(el, Array.from(visual.childNodes));
  }
  function authoredText(el) {
    // The accessible duplicate and moving pen are not authored content.
    var visual = el.querySelector(':scope > .ink-visual');
    var source = (visual || el).cloneNode(true);
    source.querySelectorAll('br').forEach(function (br) { br.replaceWith(document.createTextNode('\n')); });
    return source.textContent;
  }
  function prepare(el) {
    var old = records.get(el);
    if (old === active) { cancelAnimationFrame(frame); frame = 0; active = null; }
    queue = queue.filter(function (item) { return item !== old; });
    restore(el);
    var record = { el: el, words: [], total: 0, visible: old ? old.visible : false, done: false, started: 0, cursor: 0, authoredText: authoredText(el) };
    records.set(el, record);
    el.classList.remove('is-writing', 'ink-finished');
    if (reduced.matches || preview || !('IntersectionObserver' in window)) { record.done = true; return record; }
    var accessible = document.createElement('span');
    accessible.className = 'ink-accessible';
    var readable = el.cloneNode(true);
    readable.querySelectorAll('br').forEach(function (br) { br.replaceWith(document.createTextNode(' ')); });
    accessible.textContent = readable.textContent;
    var visual = document.createElement('span');
    visual.className = 'ink-visual';
    visual.setAttribute('aria-hidden', 'true');
    while (el.firstChild) visual.appendChild(el.firstChild);
    var walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT), nodes = [], node;
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (text) {
      var fragment = document.createDocumentFragment();
      text.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { fragment.appendChild(document.createTextNode(part)); record.total += 1; return; }
        var word = document.createElement('span');
        word.className = 'ink-word';
        word.textContent = part;
        word.style.clipPath = 'inset(0 100% 0 0)';
        var units = Array.from(part), offsets = [0];
        units.forEach(function (unit) { offsets.push(offsets[offsets.length - 1] + unit.length); });
        record.words.push({ el: word, start: record.total, length: units.length, offsets: offsets });
        record.total += units.length + punctuationPause(part);
        fragment.appendChild(word);
      });
      text.replaceWith(fragment);
    });
    var pen = document.createElement('span');
    pen.className = 'ink-pen';
    pen.setAttribute('aria-hidden', 'true');
    record.pen = pen;
    record.duration = writingDuration(record.total);
    el.append(accessible, visual, pen);
    return record;
  }
  function finish(record) {
    record.words.forEach(function (word) { word.el.style.clipPath = 'none'; });
    record.el.classList.remove('is-writing');
    record.el.classList.add('ink-finished');
    record.done = true;
    if (active === record) { cancelAnimationFrame(frame); frame = 0; active = null; }
  }
  function pump() {
    if (active || scrollPaused || blocked() || reduced.matches) return;
    queue = queue.filter(function (record) { return !record.done && records.get(record.el) === record; });
    var index = queue.findIndex(canWrite);
    if (index < 0) return;
    active = queue.splice(index, 1)[0];
    active.started = 0;
    frame = requestAnimationFrame(tick);
  }
  function enqueue(record) {
    if (!record.done && active !== record && queue.indexOf(record) < 0) queue.push(record);
    pump();
  }
  function tick(time) {
    frame = 0;
    if (scrollPaused) return;
    var record = active;
    if (!record) return;
    if (!canWrite(record)) { finish(record); pump(); return; }
    if (!record.started) record.started = time + (record.el.closest('.paper-envelope') ? 550 : 160);
    var amount = Math.max(0, (time - record.started) / record.duration) * record.total;
    if (amount >= record.total) { finish(record); pump(); return; }
    while (record.cursor < record.words.length && amount >= record.words[record.cursor].start + record.words[record.cursor].length) {
      record.words[record.cursor++].el.style.clipPath = 'none';
    }
    var word = record.words[record.cursor];
    if (word && amount >= word.start) {
      if (amount > word.start) {
        if (!record.pen.dataset.penStyle) dressPen(record);
        record.el.classList.add('is-writing');
      }
      var written = Math.min(word.length, amount - word.start);
      var count = Math.min(word.length, Math.floor(written) + 1);
      var range = document.createRange();
      range.setStart(word.el.firstChild, word.offsets[count - 1]);
      range.setEnd(word.el.firstChild, word.offsets[count]);
      var glyph = range.getBoundingClientRect(), box = record.el.getBoundingClientRect();
      // Scale local coordinates too when a paper note has a small CSS rotation.
      var scaleX = box.width / (record.el.offsetWidth || box.width || 1);
      var scaleY = box.height / (record.el.offsetHeight || box.height || 1);
      var fraction = written - Math.floor(written);
      var edge = glyph.left + glyph.width * fraction;
      var wordBox = word.el.getBoundingClientRect();
      var revealed = Math.min(1, Math.max(0, (edge - wordBox.left) / (wordBox.width || 1)));
      word.el.style.clipPath = 'inset(0 ' + (100 - revealed * 100).toFixed(2) + '% 0 0)';
      var x = (edge - box.left) / scaleX;
      var y = (glyph.bottom - glyph.height * .17 - box.top) / scaleY;
      record.pen.style.transform = 'translate3d(' + (x - 3).toFixed(1) + 'px,' + (y - 65).toFixed(1) + 'px,0)';
    }
    frame = requestAnimationFrame(tick);
  }
  var observer = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var record = records.get(entry.target);
      if (!record) return;
      record.visible = entry.isIntersecting;
      if (record.visible && !entry.target.hasAttribute('data-ink-manual')) enqueue(record);
      else if (!record.visible && active === record && !scrollPaused) finish(record);
    });
    pump();
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;
  document.querySelectorAll('[data-ink]').forEach(function (el) { prepare(el); if (observer) observer.observe(el); });
  window.PocketfulWriting = {
    setScrollPaused: function (paused) {
      paused = Boolean(paused);
      if (paused === scrollPaused) return;
      scrollPaused = paused;
      if (paused) {
        scrollPausedAt = performance.now();
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      // The cursor stays at the same letter. A long swipe must not consume the
      // sentence's writing time, including its initial pen-arrival delay.
      if (active && active.started) active.started += Math.max(0, performance.now() - scrollPausedAt);
      scrollPausedAt = 0;
      if (active) frame = requestAnimationFrame(tick);
      else pump();
    },
    write: function (el) {
      if (!el) return;
      el.setAttribute('data-ink', '');
      if (active && active.el !== el) finish(active);
      var record = prepare(el);
      var bounds = el.getBoundingClientRect();
      record.visible = bounds.bottom > 0 && bounds.top < innerHeight && !el.closest('[hidden]');
      if (observer) observer.observe(el);
      queue.unshift(record);
      pump();
    }
  };
  document.addEventListener('pocketful:letter-open', function (event) {
    event.target.querySelectorAll('[data-ink]').forEach(function (el) { window.PocketfulWriting.write(el); });
  });
  document.addEventListener('pocketful:letter-close', function (event) {
    event.target.querySelectorAll('[data-ink]').forEach(function (el) { prepare(el); });
    pump();
  });
  document.addEventListener('apology:config', function () {
    records.forEach(function (previous, el) {
      if (previous.authoredText === authoredText(el) && !previous.words.some(function (word) { return !word.el.isConnected; })) return;
      var record = prepare(el);
      var openLetter = el.closest('.paper-envelope.is-open');
      if (record.visible && (!el.hasAttribute('data-ink-manual') || openLetter)) enqueue(record);
    });
  });
  function settle() {
    if (blocked() && active) finish(active);
    if (!blocked()) pump();
  }
  document.addEventListener('visibilitychange', settle);
  document.addEventListener('apology:opening-start', settle);
  document.addEventListener('apology:opened', settle);
  reduced.addEventListener('change', function () {
    if (reduced.matches) { records.forEach(finish); queue = []; }
  });
}());
