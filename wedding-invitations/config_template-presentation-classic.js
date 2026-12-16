/* Shared helpers used by the classic template appearance modules. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../../templates/editor-registry.cjs').loadPresentations());
  } else {
    root.EA_TEMPLATE_PRESENTATION_CLASSIC = factory(root.EverafterTemplatePresentations || {});
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (presentations) {
  'use strict';
  function slots(section, rows) {
    return rows.map(([id, label, selector, kind = 'text', nativeText = false]) => ({ id, section, label, selector, kind, ...(nativeText ? { nativeText, nativeOverride: true } : {}) }));
  }
  function numbered(section, prefix, label, count, container, rows, presencePath) {
    return Array.from({ length: count }, (_, index) => {
      const position = index + 1;
      const item = container(position);
      return rows.map(([key, name, suffix, kind = 'text', sourceKey]) => ({
        id: prefix + '-' + position + '-' + key, section, label: label + ' ' + position + ' ' + name,
        selector: typeof suffix === 'function' ? suffix(item) : item + suffix, kind, whenPresent: true,
        ...(presencePath ? { presencePath: [...presencePath, index] } : {}),
        ...(presencePath && sourceKey ? { sourcePath: [...presencePath, index, sourceKey] } : {})
      }));
    }).flat();
  }
  function guestCardSlots(container) {
    return numbered('Guest details', 'guest-card', 'Guest card', 12, position =>
      container + ' > .guest-note:nth-child(' + position + ') .guest-note-copy', [
      ['title', 'heading', item => item + ' > h3:not(:has(button)), ' + item + ' > h3 > button'],
      ['description', 'text', ' p']
    ], ['travel', 'items']);
  }
  const storyTags = numbered('Story', 'story-tag', 'Story tag', 12, position => '#story-tags > span:nth-child(' + position + ')', [
    ['text', 'text', ''],
  ], ['story', 'tags']);
  const calendars = slots('Countdown', [
    ['calendar-google', 'Google Calendar button', '#google-calendar'],
    ['calendar-apple', 'Apple Calendar and Outlook button', '#apple-calendar'],
  ]);
  function galleryCards(container, captionSelector, mirrored = false) {
    return Array.from({ length: 20 }, (_, index) => {
      const selector = container + ' > [data-ea-gallery-index="' + index + '"]';
      const label = 'Photograph ' + (index + 1);
      const source = ['gallery', 'photos', index];
      const mirror = '[data-ea-photo-position="' + index + '"]';
      return [
        { id: 'gallery-photo-' + index + '-image', section: 'Photographs', label, kind: 'image',
          selector: mirrored ? '#gallery img' + mirror + ', ' + selector + ' img' : selector + ' img',
          match: mirrored ? 'all' : undefined, whenPresent: true, sourcePath: [...source, 'src'], sourceFallbackPath: source },
        { id: 'gallery-photo-' + index + '-caption', section: 'Photographs', label: label + ' caption', kind: 'text',
          selector: mirrored ? '#gallery :not(img)' + mirror + ', ' + selector + ' ' + captionSelector : selector + ' ' + captionSelector,
          match: mirrored ? 'all' : undefined, nativeText: mirrored, whenPresent: true, sourcePath: [...source, 'caption'] }
      ];
    }).flat();
  }
  const commonGallery = galleryCards('#gallery-list', '.memory-caption');
  function names(prefix, selector) {
    return [
      [prefix + '-bride', 'Bride name', selector + ' [data-bind="couple.bride"]'],
      [prefix + '-groom', 'Groom name', selector + ' [data-bind="couple.groom"]'],
    ];
  }
  function firstPage(intro, picture) {
    return slots('First page', [
      ...intro,
      ...names('hero', '#hero-title'),
      ['hero-date', 'Date as displayed', '#home [data-date]'],
      ['hero-venue', 'Venue as displayed', '#home [data-bind="couple.venue"]'],
      ...(picture ? [['hero-picture', 'First page artwork', picture, 'image']] : []),
    ]);
  }
  function familyCard(selector) {
    return [
      ...names('invite', selector),
      ['invite-blessing', 'Blessing', selector + ' [data-bind="invite.blessing"]'],
      ['invite-bride-family', 'Bride family names as displayed', selector + ' [data-parents="bride"]'],
      ['invite-groom-family', 'Groom family names as displayed', selector + ' [data-parents="groom"]'],
      ['invite-date', 'Date as displayed', selector + ' [data-date]'],
      ['invite-venue', 'Venue as displayed', selector + ' [data-bind="couple.venue"]'],
    ];
  }
  const story = slots('Story', [
    ['story-title', 'Story heading', '#story [data-bind="story.title"]'],
    ['story-copy', 'Story paragraph', '#story [data-bind="story.text"]'],
  ]);
  const travel = slots('Guest details', [
    ['travel-title', 'Guest details heading', '#travel [data-bind="travel.title"]'],
    ['travel-intro', 'Guest details introduction', '#travel [data-bind="travel.intro"]'],
    ['travel-address', 'Venue address', '#travel [data-bind="travel.address"]'],
    ['travel-map-label', 'Map link label', '#venue-map'],
  ]);
  const reply = slots('Guest replies', [
    ['rsvp-heading', 'Reply heading', '#rsvp [data-bind="rsvp.heading"]'],
    ['rsvp-message', 'Reply message', '#rsvp [data-bind="rsvp.subtext"]'],
    ['rsvp-button', 'Reply button label', '#rsvp-button'],
  ]);
  const closing = slots('Closing', [
    ...names('closing', '#closing'),
    ['closing-message', 'Closing message', '#closing [data-bind="closing.line"]'],
  ]);
  const helpers = { slots, numbered, guestCardSlots, storyTags, calendars, galleryCards, commonGallery, names, firstPage, familyCard, story, travel, reply, closing };
  return Object.fromEntries(Object.entries(presentations)
    .filter(([, presentation]) => presentation.family === 'classic')
    .map(([id, presentation]) => [id, presentation.create(helpers)]));
});
