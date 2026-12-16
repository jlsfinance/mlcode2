/* A guest's reply stores labels, not IDs. Keep those labels readable and
   unambiguous without changing the programme, calendar or saved draft. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EA_RSVP_EVENTS = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const clean = value => typeof value === 'string' ? value.trim() : '';
  const nameOf = (row, templateId) => templateId === 'vivaha'
    ? clean(row?.label) || clean(row?.title) : clean(row?.name);
  const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

  function when(row) {
    let day = clean(row.date), time = clean(row.timeWording) || clean(row.time);
    const date = /^(\d{4})-(0[1-9]|1[0-2])-(\d{2})$/.exec(day);
    if (date) day = Number(date[3]) + ' ' + months[date[2] - 1] + ' ' + date[1];
    const clock = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
    if (clock) time = (clock[1] % 12 || 12) + ':' + clock[2] + (clock[1] < 12 ? ' AM' : ' PM');
    return [day, time].filter(Boolean).join(' · ');
  }

  function labels(rows, templateId) {
    if (!Array.isArray(rows)) return [];
    const names = rows.map(row => nameOf(row, templateId));
    const reserved = new Set(names);
    const repeated = values => {
      const counts = new Map();
      for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
      return value => counts.get(value) > 1;
    };
    const duplicate = repeated(names);
    const dated = rows.map((row, i) => names[i] && duplicate(names[i])
      ? [names[i], when(row)].filter(Boolean).join(' · ') : names[i]);
    const sameTime = repeated(dated);
    const proposed = dated.map((label, i) => label && sameTime(label)
      ? [label, clean(rows[i].venue)].filter(Boolean).join(' · ') : label);
    const sharedLabel = repeated(proposed);
    return proposed.map((label, i) => {
      if (!names[i] || !duplicate(names[i])) return names[i];
      let name = label, n = 1;
      // Reserve real titles first, even when one happens to contain a suffix.
      if (sharedLabel(name) || reserved.has(name)) {
        while (reserved.has(label + ' · #' + n)) n++;
        name = label + ' · #' + n;
      }
      reserved.add(name);
      return name;
    });
  }

  function choices(rows) {
    const names = labels(rows);
    return rows.map((row, i) => names[i] === clean(row?.name) ? row :
      { ...row, name: names[i], ...(row.short ? { short: names[i] } : {}) });
  }

  function publishedChoicesMatch(rows, templateId, selection) {
    if (!Array.isArray(rows) || selection.length > rows.length) return false;
    const matches = candidates => {
      const remaining = new Map();
      for (const label of candidates) if (label) remaining.set(label, (remaining.get(label) || 0) + 1);
      return selection.every(value => {
        const label = clean(value), count = remaining.get(label);
        if (!count) return false;
        remaining.set(label, count - 1);
        return true;
      });
    };
    // Old pages sent the original names. Accept either complete representation,
    // never two different aliases for one ceremony in the same large response.
    const original = rows.map(row => nameOf(row, templateId));
    return matches(original) || matches(labels(rows, templateId));
  }

  return Object.freeze({ choices, labels, publishedChoicesMatch });
});
