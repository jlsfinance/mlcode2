/* Optional chapters and real photo collections, prepared before native scenes. */
(function () {
  'use strict';
  var initialized = false, signature, reloadTimer;
  function all(selector, root) { return Array.from((root || document).querySelectorAll(selector)); }
  function hide(node, value) {
    if (!node) return;
    node.toggleAttribute('data-ap-omitted', Boolean(value));
    if (value) all('video,audio', node).forEach(function (media) { media.pause(); });
  }
  function enabled(config, id) { return window.EverafterTemplateOptions.sectionEnabled(config, id); }
  function photoIndex(node, index) {
    all('[data-photo]', node).forEach(function (image) { image.dataset.photo = String(index); image.removeAttribute('data-full-src'); image.removeAttribute('src'); });
    all('[data-caption]', node).forEach(function (caption) { caption.dataset.caption = String(index); caption.textContent = ''; });
    all('[data-memory-note]', node).forEach(function (note) { note.dataset.memoryNote = String(index); note.textContent = ''; });
  }
  function repeat(selector, count, decorate) {
    var originals = all(selector), prototype = originals[0];
    if (!prototype || !prototype.parentNode) return;
    var parent = prototype.parentNode, next = originals[originals.length - 1].nextSibling;
    originals.forEach(function (node) { node.remove(); });
    for (var index = 0; index < count; index++) {
      var node = prototype.cloneNode(true);
      node.removeAttribute('id');
      photoIndex(node, index);
      decorate(node, index);
      parent.insertBefore(node, next);
    }
  }
  function collections(config, id) {
    var photos = config.photos || [];
    if (id === 'pocketful-of-sorry') {
      repeat('.memory-film-group > .memory-frame', photos.length, function (node, index) {
        var label = node.querySelector('.memory-frame-count');
        if (label && label.firstChild) label.firstChild.textContent = String(index + 1).padStart(2,'0') + ' / ';
      });
    }
    if (id === 'the-us-archive') {
      repeat('.develop-print[data-memory-index]', photos.length, function (node, index) {
        node.dataset.memoryIndex = String(index); node.classList.toggle('is-current', index === 0);
        node.setAttribute('aria-label', 'Memory ' + (index + 1) + ' developing');
      });
      repeat('[data-memory-caption]', photos.length, function (node, index) {
        node.dataset.memoryCaption = node.dataset.caption = String(index); node.classList.toggle('is-current', index === 0);
      });
      repeat('[data-memory-whisper]', photos.length, function (node, index) {
        node.dataset.memoryWhisper = String(index); node.removeAttribute('data-story'); node.textContent = config.memoryNotes?.[index] || '';
        node.classList.toggle('is-current', index === 0);
      });
      var total = document.querySelector('.memory-counter > span:last-child');
      if (total) total.textContent = String(photos.length).padStart(2,'0');
      all('.reunion-photo').forEach(function (node, index) { if (!photos[index]) node.remove(); });
    }
    if (id === 'the-light-i-left-on') lightAlbum(config);
  }
  function lightAlbum(config) {
    var count = config.photos.length, pages = Math.ceil(count / 3);
    var originals = all('[data-book-leaf]'), proto = originals[0];
    if (!proto) return;
    // The first three leaves and their static versions have independent
    // title and caption layers. Clones must not inherit page one's bindings.
    function heading(page, index, firstKey, labelSelector) {
      var title = page.querySelector('h2'), label = page.querySelector(labelSelector);
      var titleKey = 'albumText' + (firstKey + 1 + index * 2);
      var labelKey = 'albumText' + (firstKey + index * 2);
      title.removeAttribute('id');
      title.removeAttribute('data-story');
      label.removeAttribute('data-story');
      if (index < 3) {
        title.dataset.story = titleKey;
        // Preserve automatic pagination when the original sample count
        // would be stale. Authored labels, including blanks, always win.
        if (firstKey === 19 && pages !== 3 && config.copy[labelKey] === 'PAGE ' + (index + 1) + ' / 3') {
          label.dataset.lightWord = labelKey;
          label.textContent = 'Page ' + (index + 1) + ' / ' + pages;
        } else label.dataset.story = labelKey;
      } else {
        title.textContent = 'Our memories';
        label.textContent = 'Page ' + (index + 1) + ' / ' + pages;
      }
    }
    // Each native leaf has three positions. Missing positions are omitted,
    // while its decorative paper remains useful for one- and two-photo pages.
    repeat('[data-book-leaf]', pages, function (leaf, page) {
      leaf.dataset.bookLeaf = String(page);
      var article = leaf.querySelector('[data-book-page]'); article.dataset.bookPage = String(page);
      article.removeAttribute('aria-labelledby');
      heading(article, page, 2, '.memory-page-heading > span');
      article.querySelector('.memory-page-folio').textContent = String(page + 1).padStart(2,'0');
      all('.memory-photo', leaf).forEach(function (figure, position) {
        var index = page * 3 + position, missing = index >= count;
        photoIndex(figure,index); hide(figure,missing);
        var button = figure.querySelector('[data-book-photo]'), note = figure.querySelector('[data-memory-note]');
        button.dataset.bookPhoto = String(index); button.setAttribute('aria-controls','memory-photo-note-'+index);
        note.id = 'memory-photo-note-'+index;
      });
    });
    repeat('.static-book-page', pages, function (page, pageIndex) {
      all('[data-story]', page).forEach(function (node) { node.removeAttribute('data-story'); });
      heading(page, pageIndex, 19, '.journey-eyebrow');
      all('figure',page).forEach(function (figure,position) { var index=pageIndex*3+position;photoIndex(figure,index);hide(figure,index>=count); });
    });
  }
  function sections(config, model) {
    var light = model.id === 'the-light-i-left-on', moonlit = model.id === 'the-moonlit-post';
    var hasPhotos = config.photos.some(function (photo) { return photo.src; });
    (model.storySections || []).forEach(function (section) {
      if(section.id==='opening') return; // The native entry controller handles this.
      var selector = section.target, on = enabled(config, section.id);
      if (light) {
        if(section.id==='album') { document.body.dataset.lightAlbumEnabled = String(on && hasPhotos); selector='.static-book-page, [data-static-journey] > header, [data-journey-recovery]'; on=on&&hasPhotos; }
        if(section.id==='phone') selector='[data-phone-origin]';
        if(section.id==='date') selector='[data-pw-launch="date"], [data-pw-view="date"], .static-date';
        if(section.id==='letter-title') selector='#am-letter-title, .static-personal-note > h2';
        if(section.id==='letter') selector='[data-am-scene="letter"], .static-personal-note';
        if(section.id==='ending') selector='[data-am-scene="ending"], [data-static-journey] > footer';
      }
      if ((section.id==='memories'||section.id==='photos')&&!hasPhotos) on=false;
      if (selector && selector!=='opening') all(selector).forEach(function (node) {
        hide(node,!on);
        var seam=node.previousElementSibling;
        if(seam?.matches('.scene-seam')) hide(seam,!on);
      });
    });
    if (light) {
      hide(document.querySelector('[data-static-replay]'), !enabled(config,'opening'));
      hide(document.querySelector('[data-static-journey]'), !(enabled(config,'album')&&hasPhotos) && !['letter','date','ending'].some(function(id){return enabled(config,id);}));
    }
    if (moonlit) {
      var paintings=config.photos.filter(function(photo){return photo.role!=='postcard';});
      var cards=config.photos.filter(function(photo){return photo.role==='postcard';});
      hide(document.querySelector('[data-hero-painting]')?.closest('.hero-keepsake'),!paintings.length);
      hide(document.querySelector('#little-memories'),!enabled(config,'photos')||!cards.length);
    }
    all('a[href^="#"]').forEach(function(link){
      var id=link.getAttribute('href').slice(1),target=id&&document.getElementById(id);
      hide(link,Boolean(target&&target.closest('[data-ap-omitted]')));
    });
    var visible=(model.storySections||[]).some(function(section){return section.id!=='opening'&&enabled(config,section.id)&&(!light||section.id!=='letter-title'||enabled(config,'letter'))&&(!['photos','memories','album'].includes(section.id)||hasPhotos);});
    var empty=document.querySelector('[data-ap-empty]');
    if(!visible&&!empty){empty=document.createElement('p');empty.dataset.apEmpty='';empty.style.cssText='padding:4rem 1.5rem;text-align:center;font:1.5rem Georgia,serif';(document.querySelector(moonlit?'.moonlit-story':'.story-page,main')||document.body).appendChild(empty);}
    if(empty){empty.textContent=config.to?'For '+config.to+(config.from?' - from '+config.from:''):'';empty.hidden=visible;}
  }
  window.ApologyDynamic = {
    apply:function(config,model,mode){
      if(!initialized){
        var style=document.createElement('style');
        style.textContent='[data-ap-omitted]{display:none!important}body[data-light-album-enabled="false"]:not([data-world="opening"]) [data-story-track]{display:none!important}';
        document.head.appendChild(style);collections(config,model.id);initialized=true;
      }
      sections(config,model);
      var next=JSON.stringify([config.sections,config.photos.map(function(photo){return[Boolean(photo.src),photo.role];})]);
      if(signature!==undefined&&signature!==next&&mode.editing&&!['the-light-i-left-on','the-moonlit-post'].includes(model.id)){
        clearTimeout(reloadTimer);reloadTimer=setTimeout(function(){location.reload();},350);
      }
      signature=next;
    },
    enabled:enabled
  };
})();
