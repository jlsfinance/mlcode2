(function (root) {
  'use strict';
  const factory = root.EverafterInviteModel || (typeof require === 'function' ? require('../../shared/model.js') : null);
  const assets = '/wedding-invitations/uploads/builder-templates/Amethyst/assets/';
  const model = factory.make({
    id:'amethyst', name:'Amethyst', key:'everafter-amethyst-config', assets,
    sceneAssets:{
      garden:{image:assets + 'ceremony-mehendi-cutout.webp', alt:'An ivory floral swing with lilac drapes and golden bowls of petals'},
      evening:{image:assets + 'ceremony-music-cutout.webp', alt:'A plum divan, sitar and tabla framed by wisteria and glowing brass lamps'},
      vows:{image:assets + 'ceremony-wedding-cutout.webp', alt:'An ivory and lilac wedding mandap with jasmine, lotus flowers and a sacred fire'}
    },
    defaults:{
      couple:{bride:'Jenny', groom:'Priyansh', date:'2027-02-14', venue:'The Lilac Palace, Udaipur', whatsapp:'', hashtag:'#JennyAndPriyansh'},
      invite:{show:true, blessing:'Together with our families, we invite you to our forever', brideFather:'Mr. Sanjay Rao', brideMother:'Mrs. Priya Rao', groomFather:'Mr. Arvind Khanna', groomMother:'Mrs. Ritu Khanna'},
      gate:{wordmark:'A little wonder. A love without end.', hint:'Touch the doors to enter'},
      events:[
        {id:'mehendi', name:'Mehendi & Haldi', date:'2027-02-13', time:'11:00 AM', venue:'The Lilac Courtyard', desc:'Sunshine, flowers, and the happy beginning of our wedding celebrations.', dress:'Lilac, ivory & fresh florals', scene:'garden', image:assets + 'ceremony-mehendi-cutout.webp', imageAlt:'An ivory floral swing with lilac drapes and golden bowls of petals', mapsLink:''},
        {id:'sangeet', name:'A Night of Music', date:'2027-02-13', time:'7:00 PM', venue:'The Starlight Terrace', desc:'An evening for songs, dancing, and the people who make our world shine.', dress:'Jewel tones & evening sparkle', scene:'evening', image:assets + 'ceremony-music-cutout.webp', imageAlt:'A plum divan, sitar and tabla framed by wisteria and glowing brass lamps', mapsLink:''},
        {id:'wedding', name:'The Wedding', date:'2027-02-14', time:'4:30 PM', venue:'The Palace Garden', desc:'Join us as we turn our favourite story into a lifetime of promises.', dress:'Traditional Indian elegance', scene:'vows', image:assets + 'ceremony-wedding-cutout.webp', imageAlt:'An ivory and lilac wedding mandap with jasmine, lotus flowers and a sacred fire', mapsLink:''},
        {id:'reception', name:'The Reception', date:'2027-02-14', time:'7:30 PM', venue:'The Starlight Terrace', desc:'Dinner, warm wishes, and one more dance beneath the stars.', dress:'Pearl, plum & champagne', scene:'evening', image:assets + 'ceremony-reception-cutout.webp', imageAlt:'A candlelit reception table with plum chairs, ivory roses and lilac hydrangeas', mapsLink:''}
      ],
      story:{show:true, title:'Our favourite kind of magic.', text:'It began with a conversation that outlasted the evening. Soon, ordinary days were full of little surprises: a song sent at just the right time, a new city explored together, a hand always there to hold. The world felt bigger with you in it. This is the next chapter of our favourite adventure.', tags:['An unexpected beginning', 'A world of little wonders', 'A beautiful forever'], photo:assets + 'portrait.webp'},
      gallery:{show:true, photos:[assets + 'portrait.webp', assets + 'hero.webp', assets + 'celebration-garden.webp']},
      travel:{show:true, title:'A little journey to our forever.', intro:'We cannot wait to welcome you to Udaipur and celebrate these days together.', address:'The Lilac Palace, Udaipur, Rajasthan', mapsLink:'', items:[
        {label:'Getting here', value:'Udaipur is connected by air and rail. Let our families know your arrival plans so we can help arrange the last part of your journey.'},
        {label:'Your stay', value:'Contact our families for accommodation suggestions and room availability before making reservations.'},
        {label:'What to wear', value:'Bring your favourite festive outfits and something warm for the evening. Dress suggestions appear beside each celebration.'},
        {label:'Be here with us', value:'Your presence means everything. We would love an unplugged ceremony, with your smiles and blessings all around us.'}
      ]},
      rsvp:{show:true, mode:'native', heading:'Will you join us?', subtext:'We have saved you a place in our celebration. Let us know if you will be joining us.', btnText:'Send your RSVP', whatsapp:'', form_url:''},
      music:{enabled:true, src:'/wedding-invitations/uploads/builder-templates/Sargam/assets/music.mp3', name:'A melody for our forever'},
      closing:{show:true, line:'The most beautiful part of our story is sharing it with you.'}
    }
  });
  root.AmethystModel = model;
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
})(typeof window !== 'undefined' ? window : globalThis);
