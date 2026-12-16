/* Shared by the invitation and editor. Empty strings and arrays are intentional. */
(function (root) {
  'use strict';
  const musicConfig = typeof module === 'object' && module.exports ? require('../../../shared/lib/music-config.js') : root.EverafterMusicConfig;
  const assets = '/wedding-invitations/uploads/builder-templates/Sargam/assets/';
  const defaults = {
    couple: { bride: 'Aanya', groom: 'Rohan', date: '2026-12-14', venue: 'Suvarna Haveli, Jaipur', whatsapp: '', hashtag: '#AanyaWedsRohan' },
    invite: { show: true, blessing: 'Together with their families', brideFather: 'Mr. Dev Malhotra', brideMother: 'Mrs. Naina Malhotra', groomFather: 'Mr. Vikram Mehta', groomMother: 'Mrs. Leela Mehta' },
    gate: { wordmark: 'A little keepsake. A lifetime of love.', hint: 'Or tap the keepsake' },
    events: [
      { id: 'mehendi', name: 'Mehendi & Haldi', date: '2026-12-13', time: '11:00 AM', venue: 'The Jasmine Courtyard', desc: 'Henna-stained hands, sunlit laughter, and the first notes of our celebration.', dress: 'Sage, sunshine & florals', scene: 'mehendi', mapsLink: '' },
      { id: 'sangeet', name: 'Sangeet', date: '2026-12-13', time: '7:00 PM', venue: 'The Sheesh Mahal', desc: 'An evening of familiar songs, happy tears, and a dance floor that belongs to everyone.', dress: 'A little sparkle, a lot of joy', scene: 'sangeet', mapsLink: '' },
      { id: 'wedding', name: 'The Wedding', date: '2026-12-14', time: '4:00 PM', venue: 'The Pearl Garden', desc: 'Seven promises beneath a canopy of jasmine. Come witness the beginning of our forever.', dress: 'Traditional Indian elegance', scene: 'vows', mapsLink: '' },
      { id: 'reception', name: 'The Reception', date: '2026-12-14', time: '7:30 PM', venue: 'The Palace Terrace', desc: 'Stay for dinner, raise a toast, and help us make a few more memories.', dress: 'Evening finery', scene: 'sangeet', mapsLink: '' }
    ],
    story: { show: true, title: 'It was always you.', text: 'A borrowed umbrella. Two cups of chai. And a conversation neither of us wanted to end. What began as the smallest of moments became our favourite place to return to. Through new cities, old songs, and all the beautiful ordinary days, we kept choosing each other. Now, we choose forever.', tags: ['A chance meeting', 'A thousand little moments', 'One beautiful yes'], photo: assets + 'portrait.webp' },
    gallery: { show: true, photos: [assets + 'portrait.webp', assets + 'gallery-garden.webp', assets + 'gallery-hands.webp', assets + 'gallery-evening.webp'] },
    travel: { show: true, title: 'A palace. A celebration. You.', intro: 'Follow the music to Jaipur. We cannot wait to welcome you.', mapsLink: '', address: 'Suvarna Haveli, Jaipur, Rajasthan', items: [
      { label: 'What to wear', value: 'Bring your favourite festive Indian outfits. Each celebration has its own little mood; you will find suggestions beside the events.' },
      { label: 'Getting here', value: 'Jaipur is connected by air and rail. Please share your arrival details with our families so we can help you plan the last leg of your journey.' },
      { label: 'Your stay', value: 'Please contact our families for accommodation suggestions and room availability before making your reservations.' },
      { label: 'A little request', value: 'Your presence is our most treasured gift. During the ceremony, we would love you to put your phones away and be fully in the moment.' }
    ] },
    rsvp: { show: true, mode: 'native', heading: 'Our celebration needs you.', subtext: 'We have saved a place for you, at our table and in our hearts. Let us know if you will be joining us.', btnText: 'Send your RSVP', whatsapp: '', form_url: '' },
    music: { enabled: true, src: assets + 'music.mp3', name: 'A melody of forever' },
    closing: { show: true, line: 'Some melodies stay with us forever. You are part of ours.' }
  };
  function merge(base, over) {
    const out = JSON.parse(JSON.stringify(base));
    if (!over || typeof over !== 'object' || Array.isArray(over)) return out;
    Object.keys(over).forEach(key => {
      if (['__proto__', 'constructor', 'prototype'].includes(key) || over[key] == null) return;
      if (Array.isArray(base[key])) { if (Array.isArray(over[key])) out[key] = JSON.parse(JSON.stringify(over[key])); }
      else if (base[key] && typeof base[key] === 'object') out[key] = merge(base[key], over[key]);
      else if (!(key in base) || typeof over[key] === typeof base[key]) out[key] = typeof over[key] === 'object' ? JSON.parse(JSON.stringify(over[key])) : over[key];
    });
    return out;
  }
  function date(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const d = new Date(value + 'T12:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value ? d : null;
  }
  function escapeCalendar(value) { return String(value || '').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;'); }
  function foldCalendar(line) {
    let output = '', bytes = 0;
    for (const char of line) {
      const size = new TextEncoder().encode(char).length;
      if (bytes + size > 75) { output += '\r\n '; bytes = 1; }
      output += char; bytes += size;
    }
    return output;
  }
  function calendar(couple, now = new Date()) {
    const startDate = date(couple.date); if (!startDate) return null;
    const start = couple.date.replace(/-/g,''); const endDate = new Date(startDate);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    const end = endDate.toISOString().slice(0,10).replace(/-/g,'');
    const title = [couple.bride,couple.groom].join(' & ') + ' — Wedding';
    const query = new URLSearchParams({action:'TEMPLATE',text:title,dates:start + '/' + end,location:couple.venue,details:'We cannot wait to celebrate with you.'});
    const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Everafter//Sargam//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:' + start + '-' + encodeURIComponent(title) + '@everafter','DTSTAMP:' + now.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),'DTSTART;VALUE=DATE:' + start,'DTEND;VALUE=DATE:' + end,'SUMMARY:' + escapeCalendar(title),'LOCATION:' + escapeCalendar(couple.venue),'DESCRIPTION:We cannot wait to celebrate with you.','END:VEVENT','END:VCALENDAR'].map(foldCalendar).join('\r\n') + '\r\n';
    return { google:'https://calendar.google.com/calendar/render?' + query, ics };
  }
  const model = { assets, key: 'everafter-sargam-config', defaults, merge, date, calendar, create: source => { const next = merge(defaults, source); if (musicConfig && next.music) next.music = musicConfig.normalize(next.music, defaults.music); return root.EverafterLegacyOptions ? root.EverafterLegacyOptions.prepare(next, 'sargam') : next; } };
  root.SargamModel = model;
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
})(typeof window !== 'undefined' ? window : globalThis);
