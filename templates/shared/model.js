/* Shared data helpers. Template artwork, defaults and storage remain independent. */
(function (root) {
  'use strict';
  const musicConfig = typeof module === 'object' && module.exports ? require('../../shared/lib/music-config.js') : root.EverafterMusicConfig;
  const unsafe = new Set(['__proto__', 'constructor', 'prototype']);
  function clone(value) {
    if (Array.isArray(value)) return value.map(clone);
    if (value && typeof value === 'object') {
      const out = {};
      Object.keys(value).forEach(key => { if (!unsafe.has(key)) out[key] = clone(value[key]); });
      return out;
    }
    return value;
  }
  function merge(base, over) {
    const out = clone(base);
    if (!over || typeof over !== 'object' || Array.isArray(over)) return out;
    Object.keys(over).forEach(key => {
      if (unsafe.has(key) || over[key] == null) return;
      if (Array.isArray(base[key])) { if (Array.isArray(over[key])) out[key] = clone(over[key]); }
      else if (base[key] && typeof base[key] === 'object') out[key] = merge(base[key], over[key]);
      else if (!Object.hasOwn(base, key) || typeof over[key] === typeof base[key]) out[key] = clone(over[key]);
    });
    return out;
  }
  function date(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const d = new Date(value + 'T12:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value ? d : null;
  }
  function escapeCalendar(value) { return String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
  function foldCalendar(line) {
    let output = '', bytes = 0;
    for (const char of line) {
      const size = new TextEncoder().encode(char).length;
      if (bytes + size > 75) { output += '\r\n '; bytes = 1; }
      output += char; bytes += size;
    }
    return output;
  }
  function calendar(couple, now = new Date(), templateName = 'Invitation') {
    const startDate = date(couple.date); if (!startDate) return null;
    const start = couple.date.replace(/-/g, ''), endDate = new Date(startDate);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    const end = endDate.toISOString().slice(0, 10).replace(/-/g, '');
    const title = [couple.bride, couple.groom].filter(Boolean).join(' & ') + ' — Wedding';
    const query = new URLSearchParams({ action:'TEMPLATE', text:title, dates:start + '/' + end, location:couple.venue || '', details:'We cannot wait to celebrate with you.' });
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Everafter//' + templateName + '//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + start + '-' + encodeURIComponent(title) + '@everafter', 'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z/, 'Z'), 'DTSTART;VALUE=DATE:' + start, 'DTEND;VALUE=DATE:' + end, 'SUMMARY:' + escapeCalendar(title), 'LOCATION:' + escapeCalendar(couple.venue), 'DESCRIPTION:We cannot wait to celebrate with you.', 'END:VEVENT', 'END:VCALENDAR'].map(foldCalendar).join('\r\n') + '\r\n';
    return { google:'https://calendar.google.com/calendar/render?' + query, ics };
  }
  function make(options) {
    const defaults = clone(options.defaults);
    return { id:options.id, name:options.name, key:options.key, assets:options.assets, sceneAssets:clone(options.sceneAssets), defaults, merge, date, calendar:(couple, now) => calendar(couple, now, options.name), create:source => { const next = merge(defaults, source); if (musicConfig && next.music) next.music = musicConfig.normalize(next.music, defaults.music); return root.EverafterLegacyOptions ? root.EverafterLegacyOptions.prepare(next, options.id) : next; } };
  }
  root.EverafterInviteModel = { make, merge, date, calendar };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.EverafterInviteModel;
})(typeof window !== 'undefined' ? window : globalThis);
